import unittest
from demo import Event, explain


class Signals(unittest.TestCase):
    def setUp(self):
        self.prior = [Event("lab", "A", m, 1000, "desk") for m in (1, 2, 3)]

    def test_boundaries(self):
        self.assertEqual(len(explain(Event("lab","A",6,4000,"new"), self.prior)), 3)
        self.assertEqual(explain(Event("lab","A",7,3999,"desk"), self.prior), [])

    def test_separation(self):
        for tenant, account in [("other","A"), ("lab","B")]:
            self.assertEqual(explain(Event(tenant,account,4,6000,"new"), self.prior), [])

    def test_no_future_data(self):
        self.assertEqual(explain(Event("lab","A",1,6000,"new"), self.prior), [])

    def test_invalid_amount(self):
        with self.assertRaises(ValueError):
            Event("lab","A",2,-1,"desk")
