class CreateUserDto {
  constructor(data) {
    this.name = data.name;
    this.email = data.email;
    this.mobileNumber = data.mobileNumber;
    this.password = data.password;
    this.role = data.role || 'USER';
  }
}

module.exports = CreateUserDto;
