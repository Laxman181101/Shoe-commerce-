const returnService = require('./return.service');
const { requestReturnSchema, updateReturnStatusSchema } = require('./return.validation');

const requestReturn = async (req, res) => {
  try {
    const validatedData = requestReturnSchema.parse(req.body);
    const orderId = parseInt(req.params.orderId, 10);
    
    const returnReq = await returnService.requestReturn(req.user.id, orderId, validatedData.reason);
    res.status(201).json({ success: true, data: returnReq, message: 'Return requested successfully' });
  } catch (error) {
    if (error.errors) {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const getAllReturns = async (req, res) => {
  try {
    const returns = await returnService.getAllReturns();
    res.json({ success: true, data: returns });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateReturnStatus = async (req, res) => {
  try {
    const validatedData = updateReturnStatusSchema.parse(req.body);
    const returnId = parseInt(req.params.id, 10);
    
    const updatedReturn = await returnService.updateReturnStatus(returnId, validatedData.status);
    res.json({ success: true, data: updatedReturn, message: 'Return status updated' });
  } catch (error) {
    if (error.errors) {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  requestReturn,
  getAllReturns,
  updateReturnStatus,
};
