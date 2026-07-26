// The one and only shape every successful endpoint should respond with.
// Keeping this identical everywhere means the frontend needs one generic
// success handler instead of custom parsing per endpoint.
export class ApiResponse {
  constructor(statusCode, data = null, message = 'Success') {
    this.success = statusCode < 400
    this.statusCode = statusCode
    this.message = message
    this.data = data
  }

  send(res) {
    return res.status(this.statusCode).json({
      success: this.success,
      message: this.message,
      data: this.data,
    })
  }
}
