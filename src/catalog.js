import { createFashionImage } from "../catalogImages.js";

const brands = ["Rare Rabbit", "Armani Exchange", "Tommy Hilfiger", "Calvin Klein", "Hugo Boss", "Lacoste", "Levi's", "Puma", "Adidas", "U.S. Polo Assn."];
const styles = [
  ...["Black", "White", "Navy", "Red", "Olive", "Grey", "Blue", "Beige", "Maroon", "Mustard"].map(color => `${color} T-Shirt`),
  ...["Black", "White", "Navy", "Grey", "Graphic"].map(color => `${color} Oversized T-Shirt`),
  ...["White", "Black", "Navy", "Olive", "Beige"].map(color => `${color} Polo T-Shirt`),
  ...["Checked", "Striped", "Linen", "Oxford", "Blue"].map(color => `${color} Casual Shirt`),
  ...["White", "Sky Blue", "Black", "Pink", "Grey"].map(color => `${color} Formal Shirt`),
  ...["Indigo", "Light Blue", "Black", "Stonewash", "Dark Blue", "Grey", "Slim", "Straight", "Relaxed", "Ripped"].map(color => `${color} Jeans`),
  ...["Black", "Navy", "Grey", "Beige", "Charcoal"].map(color => `${color} Trousers`),
  ...["Black", "Olive", "Khaki", "Brown", "Stone"].map(color => `${color} Cargo Pants`),
  ...["Black", "Grey", "Navy", "Cream", "Olive", "Brown", "White", "Blue", "Burgundy", "Charcoal"].map(color => `${color} Hoodie`),
  ...["Black", "Grey", "Navy", "Cream", "Burgundy"].map(color => `${color} Sweatshirt`),
  ...["Black", "Brown", "Tan", "Navy", "Olive", "Grey", "Denim", "Suede", "Leather", "Puffer"].map(color => `${color} Jacket`),
  ...["Black", "White", "Navy", "Khaki", "Olive"].map(color => `${color} Shorts`),
  ...["Black", "White", "Navy", "Grey", "Brown", "Tan", "Olive", "Denim", "Red", "Blue"].map(color => `${color} American Casual`),
  ...["White", "Black", "Red", "Blue", "Green", "Grey", "Cream", "High-top", "Canvas", "Running"].map(color => `${color} Sneakers`)
];
const watchBrands = ["Rolex", "Omega", "TAG Heuer", "Cartier", "Breitling", "Tissot", "Seiko", "Citizen", "Longines", "Fossil"];
const watchStyles = ["Chronograph Steel Watch", "Automatic Diver Watch", "Classic Leather Watch", "Moonphase Dress Watch", "Pilot GMT Watch", "Heritage Bracelet Watch", "Minimalist Gold Watch", "Sport Titanium Watch", "Luxury Blue Dial Watch", "Diamond Marker Watch"];
const watchImages = [
  "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.pexels.com/photos/1697214/pexels-photo-1697214.jpeg?auto=compress&cs=tinysrgb&w=600&h=800&fit=crop",
  "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1495857000853-fe46c8aefc30?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1518544801976-3e159e50e5bb?auto=format&fit=crop&w=600&h=800&q=85"
];

export const fallbackProducts = [
  ...styles.map((name, index) => ({
    id: `premium-${index + 1}`,
    name: `${brands[index % brands.length]} ${name}`,
    brand: brands[index % brands.length],
    price: 1499 + (index % 12) * 500,
    preview: createFashionImage(index),
    isAccessory: false
  })),
  ...watchStyles.map((name, index) => ({
    id: `watch-${index + 1}`,
    name: `${watchBrands[index]} ${name}`,
    brand: watchBrands[index],
    category: "Watches",
    price: 24999 + index * 7500,
    preview: watchImages[index],
    isAccessory: true
  }))
];

export const colors = ["Black", "White", "Navy", "Red", "Olive", "Grey", "Blue", "Beige", "Maroon", "Mustard", "Brown", "Tan", "Khaki", "Stone", "Cream", "Burgundy", "Denim", "Pink", "Indigo", "Sky Blue", "Light Blue", "Dark Blue", "Green"];
export const clothingBrands = [...brands, ...watchBrands];
