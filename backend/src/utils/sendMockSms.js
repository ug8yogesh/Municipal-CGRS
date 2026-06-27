const sendMockSms = async (mobile, otp) => {
  console.log("====================================");
  console.log(`Mock SMS sent to ${mobile}`);
  console.log(`Your OTP is: ${otp}`);
  console.log("====================================");
};

export default sendMockSms;