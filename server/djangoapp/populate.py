import json
from pathlib import Path

from django.db import transaction

from .models import CarMake, CarModel


@transaction.atomic
def initiate():
    source = Path(__file__).resolve().parents[1] / "database" / "data" / "car_records.json"
    for item in json.loads(source.read_text(encoding="utf-8"))["cars"]:
        if not 2015 <= int(item["year"]) <= 2023:
            continue
        make, _ = CarMake.objects.get_or_create(name=item["make"])
        CarModel.objects.get_or_create(
            make=make, name=item["model"], year=item["year"],
            defaults={"body_type": item["bodyType"]},
        )
