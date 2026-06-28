class UpdateProductTypeDto {
  constructor(data) {
    this.name = data.name;
    this.description = data.description;
    this.imageUrl = data.imageUrl;
  }

  // DTO method to only include fields that are present
  toDbPayload() {
    const payload = {};
    if (this.name !== undefined) payload.name = this.name.trim();
    if (this.description !== undefined) payload.description = this.description ? this.description.trim() : null;
    if (this.imageUrl !== undefined) payload.imageUrl = this.imageUrl ? this.imageUrl.trim() : null;
    return payload;
  }
}

module.exports = UpdateProductTypeDto;
