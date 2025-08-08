// Temporary image storage utility
class ImageStorage {
  constructor() {
    this.storage = new Map();
  }

  // Store image as base64 with filename as key
  async storeImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result;
        this.storage.set(file.name, base64);
        resolve(file.name);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Get image by filename
  getImage(filename) {
    return this.storage.get(filename);
  }

  // Remove image by filename
  removeImage(filename) {
    this.storage.delete(filename);
  }

  // Get all stored image filenames
  getAllFilenames() {
    return Array.from(this.storage.keys());
  }

  // Clear all stored images
  clearAll() {
    this.storage.clear();
  }

  // Check if image exists
  hasImage(filename) {
    return this.storage.has(filename);
  }
}

// Create a singleton instance
const imageStorage = new ImageStorage();

export default imageStorage;
