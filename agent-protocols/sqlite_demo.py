import sqlite3

# Connect to the database
conn = sqlite3.connect("company.db")

# Create a cursor
cur = conn.cursor()

# Create employee table
cur.execute("""
CREATE TABLE IF NOT EXISTS employee (
    id INTEGER PRIMARY KEY,
    name TEXT
)
""")

# Insert Rahul only if he doesn't already exist
cur.execute(
    "INSERT OR IGNORE INTO employee VALUES (?, ?)",
    (1, "Rahul")
)

# Save changes
conn.commit()

# Read employees
print("Employees in database:")

for row in cur.execute("SELECT * FROM employee"):
    print(row)

# Close database
conn.close()
