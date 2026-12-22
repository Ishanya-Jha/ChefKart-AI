
import mongoose from 'mongoose';

const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, lowercase: true, required: true },
  password: { type: String, required: true, select: false },
  preferences: {
    dietary: [String],
    allergies: [String],
    cuisines: [String]
  }
}, { timestamps: true }));

export const Recipe = model('Recipe', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  description: String,
  imageUrl: { type: String, default: '' },
  cuisine: String,
  servings: Number,
  prepMinutes: Number,
  cookMinutes: Number,
  difficulty: String,
  ingredients: [{ name: String, quantity: String }],
  instructions: [String],
  dietaryTags: [String],
  nutrition: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number
  },
  source: { type: String, default: 'manual' }
}, { timestamps: true }));

export const Meal = model('Meal', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: String, required: true },
  mealType: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner', 'snack'],
    default: 'lunch'
  },
  recipe: { type: Schema.Types.ObjectId, ref: 'Recipe' },
  customTitle: String,
  servings: { type: Number, default: 1 },
  notes: String
}, { timestamps: true }));

export const ShoppingList = model('ShoppingList', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, default: 'Shopping list' },
  items: [{
    name: String,
    quantity: String,
    checked: { type: Boolean, default: false }
  }]
}, { timestamps: true }));
export const Notification = model('Notification', new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['recipe', 'meal', 'shopping', 'system'],
    default: 'system'
  },
  read: {
    type: Boolean,
    default: false
  }
}, { timestamps: true }));