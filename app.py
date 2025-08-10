from flask import Flask, render_template, request, jsonify
from cs50 import SQL

app = Flask(__name__)
db = SQL("sqlite:///birthdays.db")

db.execute("""
CREATE TABLE IF NOT EXISTS birthdays (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    month INTEGER NOT NULL CHECK(month BETWEEN 1 AND 12),
    day INTEGER NOT NULL CHECK(day BETWEEN 1 AND 31)
);
""")

@app.route("/", methods=["GET"])
def index():
    birthdays = db.execute(
        "SELECT id, name, month, day FROM birthdays"
    )
    return render_template("index.html", birthdays=birthdays)

@app.route("/api/birthdays", methods=["POST"])
def api_birthday():
    data = request.get_json(silent=True)
    if data is None:
        return jsonify(success=False, message="Expected JSON body"), 400

    raw_name = data.get("name")
    raw_month = data.get("month")
    raw_day = data.get("day")

    if raw_day is None or str(raw_day).strip() == "":
        return jsonify(success=False, message="Day not provided."), 400
    try:
        day = int(raw_day)
    except (ValueError, TypeError):
        return jsonify(success=False, message="Day must be a number"), 400
    if day < 1 or day > 31:
        return jsonify(success=False, message="Invalid day."), 400

    if raw_month is None or str(raw_month).strip() == "":
        return jsonify(success=False, message="Month not provided."), 400
    try:
        month = int(raw_month)
    except (ValueError, TypeError):
        return jsonify(success=False, message="Month must be a number"), 400
    if month < 1 or month > 12:
        return jsonify(success=False, message="Invalid month."), 400

    name = (raw_name or "").strip()
    if not name:
        return jsonify(success=False, message="Name not provided."), 400

    db.execute(
        "INSERT INTO birthdays (name, month, day) VALUES (?, ?, ?)",
        name, month, day
    )
    new_id = db.execute("SELECT last_insert_rowid() AS id")[0]["id"]

    return jsonify(
        success=True,
        birthday={"id": new_id, "name": name, "month": month, "day": day}
    ), 201
    
@app.route("/api/birthdays/<int:bid>", methods=["DELETE"])
def api_birthday_delete(bid):
    exists = db.execute("SELECT id FROM birthdays WHERE id = ?", bid)
    if not exists:
        return jsonify(success=False, message="Not found"), 404
    db.execute("DELETE FROM birthdays WHERE id = ?", bid)
    return jsonify(success=True), 200


if __name__ == "__main__":
    app.run()
