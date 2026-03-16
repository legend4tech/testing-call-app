import { Customer, GroupedCustomers } from "../types/tab.types";

const stopwords = new Set([
  "i", "want", "a", "of", "in", "it", "to", "come", "with", "very", "soft", "and", "need", "the", "this", "that"
]);

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '') 
    .split(/\s+/)
    .filter(word => word && !stopwords.has(word));
}

function vendorToSearchableText(vendor: any): string {
  const { name, remark = [], price, distance } = vendor;

  const remarkLabels = remark.map((r: any) => r.label).join(' ');
  const searchText = `${name} ${remarkLabels} ${price} ${distance}`;

  return searchText.toLowerCase();
}

export function vendorsAlgorith(searchValue: string, vendors: any): typeof vendors {
  const keywords = extractKeywords(searchValue);

  return vendors.filter((vendor: any) => {
    const vendorText = vendorToSearchableText(vendor);
    return keywords.some(keyword => vendorText.includes(keyword));
  });
}

export function groupCustomersByAlphabet(customers: Customer[]): GroupedCustomers[] {
  const sorted = [...customers].sort((a, b) => a.name.localeCompare(b.name));

  const groups: { [key: string]: Customer[] } = {};
  sorted.forEach(customer => {
    const letter = customer.name.charAt(0).toUpperCase();
    if (!groups[letter]) {
      groups[letter] = [];
    }
    groups[letter].push(customer);
  });

  return Object.keys(groups).sort().map(head => ({
    head,
    values: groups[head],
  }));
}