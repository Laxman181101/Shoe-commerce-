class UpdateUserDto {
  constructor(data) {
    if (data.name) this.name = data.name;
    if (data.email) this.email = data.email;
    if (data.mobileNumber) this.mobileNumber = data.mobileNumber;
    if (data.role) this.role = data.role;
    if (data.isBlocked !== undefined) this.isBlocked = data.isBlocked;
  }
}

module.exports = UpdateUserDto;
