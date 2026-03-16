export interface WalletAccountData {
  id: string;
  user_id: string;
  account_number: string;
  account_name: string;
  bank_name: string;
  order_ref: string;
  flw_ref: string;
  active: boolean;
  // balance: {
  //   amount: number;
  //   country_id: string;
  // };
  balance:string;
  c_at: string;
  u_at: string;
}