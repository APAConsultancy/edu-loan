export const API_CONFIG = {
  host: 'https://theunifund-api-v2-b7bydfhtfrgzbpbx.centralindia-01.azurewebsites.net',
  version: 'v1',
  eduLoanHost: 'https://localhost:44367'
} as const;

export const API_BASE_URL = `${API_CONFIG.host}/api/${API_CONFIG.version}`;

export const API_ENDPOINTS = {
  addPreDetails: 'pre-customer-details/AddPreDetails',
  addCustomerDetails: 'customer-details/AddCustomerDetails',
  addAlreadyAppliedDetails: 'customer-details/AddAlreadyAppliedDetails',
  sendContactUsEmail: 'customer-details/SendContactUsEmail',
  submitConnectEnquiry: 'connect/submit',
  universityDetails: 'universities/DetailsByCountryName',
  bankNames: 'BankNames/GetBankNames',
  cityByPinCode: 'BankNames/GetCityByPinCcode'
} as const;
