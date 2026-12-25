export type Car = {
    id: string;
    make: string;
    model: string;
    year: number;
    body: string;
    price: number;
    km: number;
    fuel: string;
    gear: string;
    condition: string;
    doors: number;
    photo: string;
    dealer: string;
};
import { imageCredits } from "./photos";
export const photo = (i: number) => imageCredits[i % imageCredits.length].url;
export const heroPhoto =
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=2000&q=85";
export const cars: Car[] = [
    {
        id: "chevrolet-camaro",
        make: "Chevrolet",
        model: "Camaro",
        year: 2018,
        body: "Coupe",
        price: 32800,
        km: 42800,
        fuel: "Petrol",
        gear: "Automatic",
        condition: "Used",
        doors: 2,
        photo: heroPhoto,
        dealer: "Alex Morgan",
    },
    {
        id: "bmw-x1",
        make: "BMW",
        model: "X1 sDrive18d",
        year: 2022,
        body: "SUV",
        price: 32800,
        km: 42800,
        fuel: "Diesel",
        gear: "Automatic",
        condition: "Used",
        doors: 5,
        photo: photo(0),
        dealer: "Alex Morgan",
    },
    {
        id: "porsche-911",
        make: "Porsche",
        model: "911 (992)",
        year: 2023,
        body: "Coupe",
        price: 98700,
        km: 18500,
        fuel: "Petrol",
        gear: "Automatic",
        condition: "Used",
        doors: 2,
        photo: photo(1),
        dealer: "Sarah Wilson",
    },
    {
        id: "toyota-rav4",
        make: "Toyota",
        model: "RAV4 LE",
        year: 2024,
        body: "SUV",
        price: 36500,
        km: 1200,
        fuel: "Petrol",
        gear: "Automatic",
        condition: "New",
        doors: 5,
        photo: photo(2),
        dealer: "Alex Morgan",
    },
    {
        id: "ford-focus",
        make: "Ford",
        model: "Focus",
        year: 2020,
        body: "Hatchback",
        price: 18700,
        km: 58400,
        fuel: "Petrol",
        gear: "Manual",
        condition: "Used",
        doors: 5,
        photo: photo(3),
        dealer: "Chris Parker",
    },
    {
        id: "chevrolet-corvette",
        make: "Chevrolet",
        model: "Corvette Stingray",
        year: 2024,
        body: "Coupe",
        price: 75800,
        km: 80,
        fuel: "Petrol",
        gear: "Automatic",
        condition: "New",
        doors: 2,
        photo: photo(4),
        dealer: "Sarah Wilson",
    },
    {
        id: "nissan-leaf",
        make: "Nissan",
        model: "Leaf SV",
        year: 2021,
        body: "Hatchback",
        price: 21900,
        km: 29600,
        fuel: "Electric",
        gear: "Automatic",
        condition: "Used",
        doors: 5,
        photo: photo(5),
        dealer: "Chris Parker",
    },
    {
        id: "audi-a4",
        make: "Audi",
        model: "A4 S Line",
        year: 2022,
        body: "Sedan",
        price: 29900,
        km: 35000,
        fuel: "Petrol",
        gear: "Automatic",
        condition: "Used",
        doors: 4,
        photo: photo(6),
        dealer: "Alex Morgan",
    },
    {
        id: "mercedes-c-class",
        make: "Mercedes-Benz",
        model: "C 200",
        year: 2023,
        body: "Sedan",
        price: 44500,
        km: 17000,
        fuel: "Petrol",
        gear: "Automatic",
        condition: "Used",
        doors: 4,
        photo: photo(7),
        dealer: "Sarah Wilson",
    },
];
export const money = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const makes = Array.from(new Set(cars.map((c) => c.make))).sort();
export const bodies = [
    "SUV",
    "Hatchback",
    "Sedan",
    "Coupe",
    "Pickup Truck",
    "Minivan",
    "Crossover",
];
export const articles = [
    {
        id: "used-car-guide",
        title: "What to check before buying a Used EVs",
        photo: photo(0),
        text: "Start with the service history, check the bodywork, inspect the tyres and arrange an independent mechanical inspection. Compare the asking price with similar vehicles before making an offer.",
    },
    {
        id: "electric-cars",
        title: "Is an electric car right for your next drive?",
        photo: photo(5),
        text: "Consider your daily mileage, home charging access and local charging network. Compare running costs, battery warranty and real-world range with your regular driving needs.",
    },
    {
        id: "suv-guide",
        title: "How to choose the right SUV for your family",
        photo: photo(2),
        text: "Think about seating, luggage space, fuel consumption and parking dimensions. Test drive several vehicles and compare their safety and comfort features.",
    },
];
