"""Explainable classroom example using only synthetic events."""
from dataclasses import dataclass
from statistics import median


@dataclass(frozen=True)
class Event:
    tenant: str
    account: str
    minute: int
    amount_cents: int
    device: str

    def __post_init__(self):
        if type(self.amount_cents) is not int or self.amount_cents <= 0:
            raise ValueError("Expected a positive integer amount in cents")


def explain(event, history):
    """Return observations for discussion, without changing a transaction."""
    prior = [x for x in history if (x.tenant, x.account) == (event.tenant, event.account)
             and x.minute < event.minute]
    reasons = []
    if prior and all(x.device != event.device for x in prior):
        reasons.append("New device")
    if len(prior) >= 3 and event.amount_cents >= 4 * median(x.amount_cents for x in prior):
        reasons.append("At least four times the historical median")
    if sum(event.minute - x.minute <= 5 for x in prior) >= 3:
        reasons.append("Three or more prior events in five minutes")
    return reasons


if __name__ == "__main__":
    sample = [Event("lab", "A", m, 1000, "desk") for m in (1, 2, 3)]
    for name, event in [
        ("Routine", Event("lab", "A", 9, 1100, "desk")),
        ("Unusual", Event("lab", "A", 5, 6000, "tablet")),
    ]:
        print(name, " | ".join(explain(event, sample)) or "No matching rules")
