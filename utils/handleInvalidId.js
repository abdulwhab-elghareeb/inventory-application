module.exports = (id, path) => {
  if (!parseInt(id)) {
    throw new TypeError(`Expected a valid id number after ${path}`);
  }
};
