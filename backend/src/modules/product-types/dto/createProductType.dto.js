class CreateProductTypeDto {
  constructor(data) {
    this.name = data.name;
    this.description = data.description || null;
    this.imageUrl = data.imageUrl || null;
  }

  // DTO method to prepare payload for DB
  toDbPayload() {
    return {
      name: this.name.trim(),
      description: this.description ? this.description.trim() : null,
      imageUrl: this.imageUrl ? this.imageUrl.trim() : null
    };
  }
}

module.exports = CreateProductTypeDto;
