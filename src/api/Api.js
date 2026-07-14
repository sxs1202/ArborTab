const API_1 = 'https://api.miniits.com';
export const getServiceHost = (root = '/browser-desktop-server-api/') => {
  let prod = API_1 + root;
  return process.env.NODE_ENV === 'production' ? prod : 'http://127.0.0.1:20000' + root;
};
