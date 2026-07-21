from datetime import date, timedelta, datetime
from typing import Tuple


def range_bounds(range_: str, ref_date: date) -> Tuple[datetime, datetime]:
    if range_ == "day":
        start = ref_date
        end = ref_date
    elif range_ == "week":
        start = ref_date - timedelta(days=ref_date.weekday())
        end = start + timedelta(days=6)
    elif range_ == "month":
        start = ref_date.replace(day=1)
        if ref_date.month == 12:
            next_month = ref_date.replace(year=ref_date.year + 1, month=1, day=1)
        else:
            next_month = ref_date.replace(month=ref_date.month + 1, day=1)
        end = next_month - timedelta(days=1)
    else:
        raise ValueError("range must be day, week, or month")

    start_dt = datetime.combine(start, datetime.min.time())
    end_dt = datetime.combine(end, datetime.max.time())
    return start_dt, end_dt


def days_in_range(range_: str, ref_date: date) -> int:
    if range_ == "day":
        return 1
    if range_ == "week":
        return 7
    if range_ == "month":
        if ref_date.month == 12:
            next_month = ref_date.replace(year=ref_date.year + 1, month=1, day=1)
        else:
            next_month = ref_date.replace(month=ref_date.month + 1, day=1)
        return (next_month - ref_date.replace(day=1)).days
    raise ValueError("range must be day, week, or month")
