export interface Review {
  name: string;
  text: string;
  rating?: 1 | 2 | 3 | 4 | 5;
  source?: string;
  date?: string;
};

export interface Service {
  service: string;
  price:  string;
  priceNote?: string;
};
