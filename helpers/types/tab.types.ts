export type ITab = {
	icon: any;
	color: any;
	name: any;
	focused: any;
};

export type Customer = {
  id: string;
  name: string;
  number: string;
};

export type GroupedCustomers = {
  head: string;
  values: Customer[];
};