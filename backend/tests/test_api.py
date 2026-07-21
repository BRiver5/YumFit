def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200


def test_list_foods_seeded(client):
    r = client.get("/foods")
    assert r.status_code == 200
    foods = r.json()
    assert len(foods) >= 40
    names = [f["name"] for f in foods]
    assert "Apple" in names
    assert "Chicken Breast" in names


def test_search_foods(client):
    r = client.get("/foods", params={"search": "chicken"})
    assert r.status_code == 200
    foods = r.json()
    assert len(foods) >= 1
    assert all("chicken" in f["name"].lower() for f in foods)


def test_create_custom_food_and_filter(client):
    r = client.post(
        "/foods",
        json={
            "name": "Homemade Smoothie",
            "icon": "🥤",
            "serving_desc": "1 glass",
            "kcal": 210,
            "carbs_g": 40,
            "protein_g": 6,
            "fat_g": 3,
        },
    )
    assert r.status_code == 200
    food = r.json()
    assert food["is_custom"] is True

    r = client.get("/foods", params={"filter": "custom"})
    custom = r.json()
    assert len(custom) == 1
    assert custom[0]["name"] == "Homemade Smoothie"


def test_log_entry_lifecycle(client):
    foods = client.get("/foods", params={"search": "Apple"}).json()
    apple_id = foods[0]["id"]

    r = client.post("/logs", json={"food_id": apple_id, "quantity": 2})
    assert r.status_code == 200
    entry = r.json()
    assert entry["kcal"] == foods[0]["kcal"] * 2

    r = client.get("/logs", params={"range": "day"})
    data = r.json()
    assert len(data["entries"]) == 1
    assert data["total_kcal"] == entry["kcal"]

    r = client.delete(f"/logs/{entry['id']}")
    assert r.status_code == 200

    r = client.get("/logs", params={"range": "day"})
    assert r.json()["entries"] == []


def test_preset_create_and_log(client):
    foods = client.get("/foods").json()
    chicken = next(f for f in foods if f["name"] == "Chicken Breast")
    apple = next(f for f in foods if f["name"] == "Apple")

    r = client.post(
        "/presets",
        json={
            "name": "Chicken & Apple",
            "icon": "🥗",
            "ingredients": [
                {"food_id": chicken["id"], "quantity": 1},
                {"food_id": apple["id"], "quantity": 1},
            ],
        },
    )
    assert r.status_code == 200
    preset = r.json()
    assert preset["total_kcal"] == chicken["kcal"] + apple["kcal"]

    r = client.post(f"/presets/{preset['id']}/log")
    assert r.status_code == 200
    log_result = r.json()
    assert len(log_result["entries"]) == 2

    r = client.get("/logs", params={"range": "day"})
    assert len(r.json()["entries"]) == 2

    r = client.delete(f"/presets/{preset['id']}")
    assert r.status_code == 200
    assert client.get("/presets").json() == []


def test_metrics_update(client):
    r = client.put("/metrics", json={"steps": 4500, "water_glasses": 3})
    assert r.status_code == 200
    data = r.json()
    assert data["steps"] == 4500
    assert data["water_glasses"] == 3

    r = client.put("/metrics", json={"water_glasses": 5})
    assert r.json()["water_glasses"] == 5
    assert r.json()["steps"] == 4500

    r = client.get("/metrics")
    assert r.json()["steps"] == 4500


def test_stats_empty_state(client):
    r = client.get("/stats", params={"range": "day"})
    data = r.json()
    assert data["has_data"] is False
    assert data["kcal_total"] == 0


def test_stats_with_data(client):
    foods = client.get("/foods", params={"search": "Chicken Breast"}).json()
    client.post("/logs", json={"food_id": foods[0]["id"], "quantity": 1})
    client.put("/metrics", json={"exercise_minutes": 30, "weight": 73})

    r = client.get("/stats", params={"range": "day"})
    data = r.json()
    assert data["has_data"] is True
    assert data["kcal_total"] == foods[0]["kcal"]
    assert data["exercise_minutes"] == 30
    assert data["weight"] == 73
    assert data["macros_recommended"]["carbs_g"] > 0


def test_device_settings_and_reset(client):
    r = client.put("/device", json={"daily_kcal_target": 2200, "nickname": "Lion"})
    assert r.status_code == 200
    assert r.json()["daily_kcal_target"] == 2200
    assert r.json()["nickname"] == "Lion"

    foods = client.get("/foods", params={"search": "Apple"}).json()
    client.post("/logs", json={"food_id": foods[0]["id"], "quantity": 1})

    r = client.post("/device/reset")
    assert r.status_code == 200

    assert client.get("/logs", params={"range": "day"}).json()["entries"] == []
    assert client.get("/presets").json() == []


def test_missing_device_header_rejected(client):
    client.headers.pop("X-Device-Id")
    r = client.get("/foods")
    assert r.status_code in (400, 422)
