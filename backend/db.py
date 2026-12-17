import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

MONGO_URI = os.environ.get("MONGO_URI", "mongodb://127.0.0.1:27017/")

client = MongoClient(MONGO_URI)

db = client["vehicle_analyzer"]

users_collection = db["users"]

#New collection 
reports_collection = db["reports"]

# Admin collections
accessories_collection = db["accessories"]
orders_collection = db["orders"]