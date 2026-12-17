# FraudShield AI | Transaction signals

The original design proposed specialist agents and a PostgreSQL schema. This first executable experiment implements three transparent rules with synthetic events. It uses no trained model and makes no account decisions.

~~~sh
python demo.py
python -m unittest test_demo
~~~

Compare an ordinary event with one on a new device, above the spending threshold and close to three earlier events. Change the minute from 5 to 9 to see the velocity signal disappear. The baseline uses only earlier timestamps for the same tenant and account.

The [PostgreSQL design](database/schema.sql) is a separate design artifact. The demo uses in-memory examples. Before connecting storage, enforce tenant-scoped relationships and replace personal identifiers with synthetic references. The thresholds are illustrative and have no measured accuracy.
