const CustomBadRequestError = require("../errors/CustomBadRequestError");

module.exports = (id, path) => {
  if (!parseInt(id)) {
    throw new CustomBadRequestError(`Expected a valid id number after ${path}`);
  }
};
