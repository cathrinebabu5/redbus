const Customer = require("../models/customer");

// will add customer if custmer with that email does not exist
exports.addNewCustomer = async (req, res) => {
  let email = req.body.email;
  let existingCustomer = await Customer.findOne({ email: email }).lean().exec();
  if (existingCustomer) {
    res.send(existingCustomer);
  } else {
    let newCustomer = await Customer.create(req.body);
    res.send(newCustomer);
  }
};

const defaultPreferences = { seat: "window", notifications: { email: true, sms: false } };

const mergePreferences = (target, source) => {
  for (const key in source) {
    if (source[key] && typeof source[key] === "object") {
      if (!target[key]) target[key] = {};
      mergePreferences(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
};

exports.buildPreferences = (req, res) => {
  const base = JSON.parse(JSON.stringify(defaultPreferences));
  res.send(mergePreferences(base, req.body));
};
