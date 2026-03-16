import images from "@/constants/images";

import Icons from "@/constants/Icons";
import { CountryN } from "@/helpers/types/types";
import Support from "../assets/svgs/account/settings/24-support.svg";
import Global from "../assets/svgs/account/settings/global.svg";
import Information from "../assets/svgs/account/settings/information.svg";
import LocationPin from "../assets/svgs/account/settings/location.svg";
import Logout from "../assets/svgs/account/settings/logout.svg";
import Money3 from "../assets/svgs/account/settings/money-3.svg";
import NotificationSafe from "../assets/svgs/account/settings/notification.svg";
import ScuritySafe from "../assets/svgs/account/settings/security-safe.svg";
import UserRemove from "../assets/svgs/account/settings/user-remove.svg";
import FlutterWave from "../assets/svgs/wallet/flutterwave.svg";
import Paystack from "../assets/svgs/wallet/paystack.svg";

import Cart from "../assets/icons/quicklinks/cart.svg";
import CreateStore from "../assets/icons/quicklinks/createStore.svg";
import TrackOrder from "../assets/icons/quicklinks/order completed.svg";
import Premium from "../assets/icons/quicklinks/premium.svg";
import Problem from "../assets/icons/quicklinks/problem.svg";
import RateKudicall from "../assets/icons/quicklinks/star-rating 1.svg";
import ContactSupport from "../assets/icons/quicklinks/support.svg";

import Agric from "../assets/icons/categories/agric.svg";
import Babies from "../assets/icons/categories/babies.svg";
import Commercial from "../assets/icons/categories/commercial.svg";
import Electronics from "../assets/icons/categories/elect.svg";
import Fashion from "../assets/icons/categories/fashion.svg";
import HealthBeauty from "../assets/icons/categories/healthbeauty.svg";
import HomeAppliances from "../assets/icons/categories/homeappliances.svg";
import Jobs from "../assets/icons/categories/jobs.svg";
import Pets from "../assets/icons/categories/pets.svg";
import Phones from "../assets/icons/categories/phones.svg";
import Property from "../assets/icons/categories/property.svg";
import Services from "../assets/icons/categories/service.svg";
import Sports from "../assets/icons/categories/sport.svg";
import Trending from "../assets/icons/categories/trending.svg";
import Vehicle from "../assets/icons/categories/vehicle.svg";
import RepairConstruct from "../assets/icons/categories/works.svg";
import DollarSignIcon from "@/components/icons/DollarSignIcon";
import ShopIcon from "@/components/icons/ShopIcon";
import { CartIcon } from "@/components/icons/CartIcon";
import UserCircleIcon from "@/components/icons/UserCircleIcon";
import { CartFillIcon } from "@/components/icons/CartFillIcon";
import CartIconFill from "@/components/icons/CartIconFill";
import { CartNewIcon } from "@/components/icons/CartNewIcon";
import { FileIcon } from "@/components/icons/FileIcon";
import FileIcon2 from "@/components/icons/FileIcon2";
import BlockIcon from "@/components/icons/BlockIcon";

export const nigerianLanguages = [
  { value: "English", label: "English" },
  { value: "Bajju", label: "Bajju" },
  { value: "Berom", label: "Berom" },
  { value: "Bura", label: "Bura" },
  { value: "Ebira", label: "Ebira" },
  { value: "Edo", label: "Edo" },
  { value: "Efik", label: "Efik" },
  { value: "Fulfulde", label: "Fulfulde" },
  { value: "Gwari", label: "Gwari" },
  { value: "Hausa", label: "Hausa" },
  { value: "Ibibio", label: "Ibibio" },
  { value: "Idoma", label: "Idoma" },
  { value: "Igala", label: "Igala" },
  { value: "Igbo", label: "Igbo" },
  { value: "Ijaw", label: "Ijaw" },
  { value: "Itsekiri", label: "Itsekiri" },
  { value: "Jukun", label: "Jukun" },
  { value: "Kanuri", label: "Kanuri" },
  { value: "Margi", label: "Margi" },
  { value: "Nupe", label: "Nupe" },
  { value: "Sayawa", label: "Sayawa" },
  { value: "Tiv", label: "Tiv" },
  { value: "Urhobo", label: "Urhobo" },
  { value: "Yoruba", label: "Yoruba" },
  { value: "Zarma", label: "Zarma" },
];

export const quicklinks = [
  { icon: CreateStore, id: 1, label: "Create store", url: "/CreateStore" },
  { icon: TrackOrder, id: 2, label: "Track order", url: "/OrderTracking" },
  { icon: Cart, id: 3, label: "Cart", url: "/Cart" },
  { icon: Premium, id: 4, label: "Subscribe to premium", url: "" },
  { icon: ContactSupport, id: 5, label: "Contact support", url: "/(support)" },
  { icon: Problem, id: 6, label: "Report a problem", url: "/(support)" },
  { icon: RateKudicall, id: 7, label: "Rate kudicall", url: "" },
];

export const vendors = [
  {
    id: "a6030a4e-7cbc-4413-a932-e236cc916497",
    normalID: 1,
    name: "Oma’s Egusi",
    image_url:
      "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto,w_600,c_fill/v1756488569/jollof_fp4ixm.jpg",
    distance_km: 5,
    average_price: "6000",
    rating: 4.5,
    remark: [
      { id: 5, label: "Most called", iconId: 1 },
      { id: 6, label: "Fast response", iconId: 2 },
    ],
  },
  {
    id: "7ecd331f-decb-44ff-b0d2-f438839460dc",
    normalID: 2,
    name: "Fresh fruits",
    image_url:
      "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto,w_600,c_fill/v1756488569/jollof_fp4ixm.jpg",
    distance_km: 7,
    average_price: "3000",
    rating: 0,
    remark: [
      { id: 1, label: "Open", iconId: 3 },
      { id: 2, label: "Fast response", iconId: 2 },
    ],
  },
  {
    id: "3625bbfe-f2de-43e8-b464-ce6ea1210099",
    normalID: 3,
    name: "Fitness corner",
    image_url:
      "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto,w_600,c_fill/v1756488569/jollof_fp4ixm.jpg",
    distance_km: 15,
    average_price: "2000",
    rating: 4.5,
    remark: [
      { id: 7, label: "New vendor", iconId: 4 },
      { id: 8, label: "Open", iconId: 3 },
    ],
  },
  {
    id: "3625bbfe-f2de-43e8-b464-ce6ea1210091",
    normalID: 4,
    name: "Egusi fruits",
    image_url:
      "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto,w_600,c_fill/v1756488569/jollof_fp4ixm.jpg",
    distance_km: 7,
    average_price: "3000",
    rating: 0,
    remark: [
      { id: 1, label: "Open", iconId: 3 },
      { id: 2, label: "Fast response", iconId: 2 },
    ],
  },
  {
    id: "7ecd331f-decb-44ff-b0d2-f438839460dd",
    normalID: 5,
    name: "Davids Egusi",
    image_url:
      "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto,w_600,c_fill/v1756488569/jollof_fp4ixm.jpg",
    distance_km: 15,
    average_price: "2000",
    rating: 4.5,
    remark: [
      { id: 7, label: "New vendor", iconId: 4 },
      { id: 8, label: "Open", iconId: 3 },
    ],
  },
];

export const contacts = [
  {
    id: 1,
    name: "Oma's Egusi",
    isFavorite: true,
    callType: 0,
    callDirection: "incoming",
    callStatus: "missed",
    times: 3,
    endResult: "Payment confirmed",
  },
  {
    id: 2,
    name: "Egusi Point",
    isFavorite: true,
    callType: 0,
    callDirection: "incoming",
    callStatus: "missed",
    times: 1,
    endResult: "",
  },
  {
    id: 3,
    name: "Food Court",
    isFavorite: true,
    callType: 1,
    callDirection: "outgoing",
    callStatus: "answered",
    times: 0,
    endResult: "",
  },
  {
    id: 4,
    name: "Stephs Mall",
    isFavorite: true,
    callType: 1,
    callDirection: "incoming",
    callStatus: "answered",
    times: 0,
    endResult: "",
  },
  {
    id: 5,
    name: "Court yard",
    isFavorite: true,
    callType: 0,
    callDirection: "outgoing",
    callStatus: "answered",
    times: 0,
    endResult: "",
  },
  {
    id: 6,
    name: "Ecma Boys",
    isFavorite: true,
    callType: 1,
    callDirection: "incoming",
    callStatus: "missed",
    times: 8,
    endResult: "",
  },
];

export const products = [
  {
    product: {
      id: 1,

      store_id: 1001,
      product_name: "Jollof Rice",
      price: 7000,
      image_id: "jollof-rice-1",
      category_id: 2,
      category_name: "Personal Care",
      status: "Available",
      description:
        "Delicious West African jollof rice served with spicy tomato sauce and veggies",
    },
    images: [
      {
        url: "https://res.cloudinary.com/dg646glii/image/upload/f_auto,q_auto,w_600,c_fill/v1756393487/cld-sample-4.jpg",
      },
    ],
  },
  {
    product: {
      id: 2,
      store_id: 1002,
      product_name: "White Rice & Stew",
      price: 3000,
      image_id: "white-rice-1",
      category_id: 2,
      category_name: "Restaurants & Food",
      status: "Out of Stock",
      description:
        "Steamed white rice paired with a rich, flavorful tomato stew",
    },
    images: [
      {
        url: "https://res.cloudinary.com/dg646glii/image/upload/f_auto,q_auto,w_600,c_fill/v1756393487/cld-sample-4.jpg",
      },
    ],
  },
  {
    product: {
      id: 3,
      store_id: 1003,
      product_name: "Coconut Rice",
      price: 300,
      image_id: "coconut-rice-1",
      category_id: 2,
      category_name: "Restaurants & Food",
      status: "Available",
      description:
        "Creamy coconut-infused rice with a hint of ginger and vegetables",
    },
    images: [
      {
        url: "https://res.cloudinary.com/dg646glii/image/upload/f_auto,q_auto,w_600,c_fill/v1756393487/cld-sample-4.jpg",
      },
    ],
  },
  {
    product: {
      id: 4,
      store_id: 1004,
      product_name: "Ofe Akwu Rice",
      price: 20000,
      image_id: "ofe-akwurice-1",
      category_id: 2,
      category_name: "Restaurants & Food",
      status: "Suspended",
      description:
        "Traditional rice served with rich palm nut (ofe akwu) sauce and assorted meats",
    },
    images: [
      {
        url: "https://res.cloudinary.com/dg646glii/image/upload/f_auto,q_auto,w_600,c_fill/v1756393487/cld-sample-4.jpg",
      },
    ],
  },
  {
    product: {
      id: 5,
      store_id: 1005,
      product_name: "Jollof Rice (Small)",
      price: 700,
      image_id: "jollof-small-1",
      category_id: 2,
      category_name: "Restaurants & Food",
      status: "Available",
      description:
        "Small portion of tasty jollof rice ideal for light meals or kids",
    },
    images: [
      {
        url: "https://res.cloudinary.com/dg646glii/image/upload/f_auto,q_auto,w_600,c_fill/v1756393487/cld-sample-4.jpg",
      },
    ],
  },
  {
    product: {
      id: 6,
      store_id: 1004,
      product_name: "Ofe Akwu Rice (Special)",
      price: 1500,
      image_id: "ofe-akwurice-2",
      category_id: 2,
      category_name: "Personal Care",
      status: "Available",
      description:
        "Special dish of rice and palm nut sauce with goat meat and spices",
    },
    images: [
      {
        url: "https://res.cloudinary.com/dg646glii/image/upload/f_auto,q_auto,w_600,c_fill/v1756393487/cld-sample-4.jpg",
      },
    ],
  },
  {
    product: {
      id: 7,
      store_id: 1005,
      product_name: "Jollof Rice (Repeat)",
      price: 1900,
      image_id: "jollof-repeat-1",
      category_id: 2,
      category_name: "Restaurants & Food",
      status: "Available",
      description:
        "Classic jollof rice served with fried plantain and grilled chicken",
    },
    images: [
      {
        url: "https://res.cloudinary.com/dg646glii/image/upload/f_auto,q_auto,w_600,c_fill/v1756393487/cld-sample-4.jpg",
      },
    ],
  },
];
export const orderIssues = [
  {
    issueID: "#000006",
    status: "Pending",
    kitchen: "Oma's Kitchen",
    image: images.avatar,
    Filed: "Aug 06,2024",
    Updated: "Aug 06, 2024",
  },
  {
    issueID: "#000006",
    status: "In progress",
    kitchen: "Oma's Kitchen",
    image: images.avatar,
    Filed: "Aug 06,2024",
    Updated: "Aug 06, 2024",
  },
  {
    issueID: "#000006",
    status: "Resolved",
    kitchen: "Oma's Kitchen",
    image: images.avatar,
    Filed: "Aug 06,2024",
    Updated: "Aug 06, 2024",
  },
  {
    issueID: "#000006",
    status: "Cancelled",
    kitchen: "Oma's Kitchen",
    image: images.avatar,
    Filed: "Aug 06,2024",
    Updated: "Aug 06, 2024",
  },
  {
    issueID: "#000006",
    status: "Cancelled",
    kitchen: "Oma's Kitchen",
    image: images.avatar,
    Filed: "Aug 06,2024",
    Updated: "Aug 06, 2024",
  },
  {
    issueID: "#000006",
    status: "Cancelled",
    kitchen: "Oma's Kitchen",
    image: images.avatar,
    Filed: "Aug 06,2024",
    Updated: "Aug 06, 2024",
  },
];
export const productIssues = [
  {
    name: "Egusi",
    subTitle: "Appeal submitted :Under review",
    image: images.egusi,
  },
  { name: "Akpu", subTitle: "Submit appeal", image: images.abacha },
  { name: "Garri", subTitle: "Appeal submitted:Denied", image: images.jollof },
];
export const orderIssuesAgainst = [
  {
    issueID: "#000006",
    status: "Pending",
    kitchen: "Oma's Kitchen",
    image: images.avatar,
    Filed: "Aug 06,2024",
    Updated: "Aug 06, 2024",
  },
  {
    issueID: "#000006",
    status: "In progress",
    kitchen: "Oma's Kitchen",
    image: images.avatar,
    Filed: "Aug 06,2024",
    Updated: "Aug 06, 2024",
  },
  {
    issueID: "#000006",
    status: "Resolved",
    kitchen: "Oma's Kitchen",
    image: images.avatar,
    Filed: "Aug 06,2024",
    Updated: "Aug 06, 2024",
  },
];

export const reviews = [
  {
    id: 1,
    username: "Elizabeth D",
    date: "jan 25, 2024",
    ratings: 4,
    comment:
      "My order came in sooner than i expected and they were super nice to me",
    orders: 2,
  },
  {
    id: 2,
    username: "Ryan Raju",
    date: "Feb 26, 2025",
    ratings: 6,
    comment:
      "My order came in sooner than i expected and they were super nice to me",
    orders: 7,
  },
  {
    id: 3,
    username: "Sunday D",
    date: "jan 25, 2024",
    ratings: 4,
    comment:
      "My order came in sooner than i expected and they were super nice to me",
    orders: 3,
  },
  {
    id: 4,
    username: "Emmybliz",
    date: "Mar 25, 2024",
    ratings: 8,
    comment:
      "My order came in sooner than i expected and they were super nice to me",
    orders: 1,
  },
  {
    id: 5,
    username: "Magdalene Sui",
    date: "Jun 1, 2024",
    ratings: 2,
    comment:
      "My order came in sooner than i expected and they were super nice to me",
    orders: 5,
  },
];

export const genderOptions = [
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
  { label: "Other", value: "Other" },
  { label: "Prefer not to say", value: "PreferNotToSay" },
];

export const categories = [
  {
    id: "1",
    title: "Rice",
    image:
      "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto/v1756488572/rice_wfua7k.jpg",
    available: 30,
  },
  {
    id: "2",
    title: "Electrician",
    image:
      "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto/v1756488564/elect_st6qvi.jpg",
    available: 1,
  },
  {
    id: "3",
    title: "Car",
    image:
      "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto/v1756488564/cars_ghcjql.jpg",
    available: 5,
  },
  {
    id: "4",
    title: "Ice Cream",
    image:
      "https://res.cloudinary.com/dlmrfu7uw/image/f_auto,q_auto/upload/v1756488567/ice-cream_jgugpx.jpg",
    available: 3,
  },
];

export const upSlideLocations = ["Lagos", "Ikoyi", "Lekki", "Owerri", "Asaba"];
export const listText = [
  {
    label: "When creating an item, you’ll:",
    items: [
      "Give it a name",
      "Set a price (enter 0 if it’s free or unfixed price)",
      "Mark it as available or out of stock",
      "Assign it to a group (e.g. Size, Drink, Colour, Protein)",
      "Add an image",
    ],
  },
  {
    label: "When setting up a product:",
    items: [
      "Items in groups added under Extras will show their prices",
      "Items in groups added under Complementary will hide their prices (but still apply)",
    ],
  },
];
export const locationData = [
  {
    id: 1,
    label: "By region",
    value: [
      { id: 2, name: "All" },
      { id: 3, name: "South East" },
      { id: 4, name: "South South" },
      { id: 5, name: "South West" },
      { id: 6, name: "North East" },
      { id: 7, name: "North Central" },
      { id: 8, name: "North West" },
    ],
  },
  {
    id: 2,
    label: "By state",
    value: [
      { id: 2, name: "All" },
      { id: 3, name: "Abia", cities: ["All cities", "Umuahia", "Aba"] },
      { id: 4, name: "Adamawa", cities: ["All cities", "Umuahia", "Aba"] },
      {
        id: 5,
        name: "Akwa Ibom",
        cities: ["All cities", "Uyo", "Ikot Ekpene"],
      },
      { id: 6, name: "Anambra", cities: ["All cities", "Awka", "Onitsha"] },
      { id: 7, name: "Ekiti", cities: ["All cities", "Umuahia", "Aba"] },
      { id: 8, name: "Enugu", cities: ["All cities", "Umuahia", "Aba"] },
      { id: 9, name: "Imo", cities: ["All cities", "Owerri", "Mbise"] },
    ],
  },
];

export const userLocationData = [
  {
    id: 1,
    label: "Region",
    value: [
      { id: 3, name: "South East" },
      { id: 4, name: "South South" },
      { id: 5, name: "South West" },
      { id: 6, name: "North East" },
      { id: 7, name: "North Central" },
      { id: 8, name: "North West" },
    ],
  },
  {
    id: 2,
    label: "State",
    value: [
      { id: 3, name: "Abia" },
      { id: 4, name: "Adamawa" },
      { id: 5, name: "Akwa Ibom" },
      { id: 6, name: "Anambra" },
      { id: 7, name: "Ekiti" },
      { id: 8, name: "Enugu" },
      { id: 9, name: "Imo" },
    ],
  },
];

export const customers = [
  // { id: "1", name: "John Doe", number: "08012345678" },
  // { id: "2", name: "Jane Smith", number: "08023456789" },
  // { id: "3", name: "Michael Brown", number: "08034567890" },
  // { id: "4", name: "Emily Johnson", number: "08045678901" },
  // { id: "5", name: "David Lee", number: "08056789012" },
  // { id: "6", name: "Sarah Kim", number: "08067890123" },
  // { id: "7", name: "Chris Evans", number: "08078901234" },
  // { id: "8", name: "Jessica White", number: "08089012345" },
  // { id: "9", name: "Daniel Green", number: "08090123456" },
  // { id: "10", name: "Olivia Black", number: "08001234567" },
  // { id: "11", name: "Amanda Cole", number: "08011223344" },
  // { id: "12", name: "Anthony Adams", number: "08022334455" },
];

export const foodcategories = [
  { title: "Rice", available: "3" },
  { title: "Phone", available: "10" },
  { title: "Shoes", available: "5" },
  { title: "Drinks", available: "30" },
  { title: "Furniture", available: "100" },
  { title: "Electrician", available: "6" },
  { title: "Plumber", available: "31" },
  { title: "Bible", available: "6" },
  { title: "Perfume", available: "30" },
  { title: "Laptop", available: "3" },
  { title: "Smartwatch", available: "2" },
  { title: "Vegetable", available: "17" },
  { title: "Bag", available: "5" },
  { title: "Sneakers", available: "1" },
  { title: "Cake", available: "0" },
  { title: "Books", available: "13" },
  { title: "Heels", available: "12" },
  { title: "Jewelry", available: "10" },
];

export const items = [
  "Discover vendors and products related to it",
  "Call or message sellers instantly",
  "See what’s trending around you",
];

export const keywordcategories = [
  { id: 1, name: "All" },
  { id: 2, name: "Trending" },
  { id: 3, name: "Vehicles" },
  { id: 4, name: "Property" },
  { id: 5, name: "Phones & Tablets" },
  { id: 6, name: "Electronics" },
  { id: 7, name: "Home Appliances" },
  { id: 8, name: "Health & Beauty" },
  { id: 9, name: "Fashion" },
  { id: 10, name: "Sports, Arts & Outdoors" },
  { id: 11, name: "Jobs" },
  { id: 12, name: "Services" },
  { id: 13, name: "Babies & Kids" },
  { id: 14, name: "Pets" },
  { id: 15, name: "Agriculture & Food" },
  { id: 16, name: "Commercial equipment" },
  { id: 17, name: "Repair & Construction" },
];

export const badges = [
  { id: 1, name: "All" },
  { id: 2, name: "Most called" },
  { id: 3, name: "Fast response" },
  { id: 4, name: "Open" },
  { id: 5, name: "Recently active" },
  { id: 6, name: "New vendor" },
];

export const ratings = [
  { id: 1, name: "All" },
  { id: 2, name: "1.0" },
  { id: 3, name: "2.0" },
  { id: 4, name: "2.5" },
  { id: 5, name: "3.0" },
  { id: 6, name: "3.5" },
  { id: 7, name: "4.0" },
  { id: 8, name: "4.5" },
  { id: 9, name: "5.0" },
];

export const favtype = [
  { id: 1, name: "All" },
  { id: 2, name: "Keyword" },
  { id: 3, name: "Vendor" },
  { id: 4, name: "Contact" },
];

export const favorites = [
  {
    id: "10930",
    name: "Aaron Jewel",
    isFavorite: true,
    callType: "",
    callDirection: "",
    callStatus: "",
    times: "",
    endResult: "",
  },
  {
    id: "23o3",
    name: "Abel",
    isFavorite: true,
    callType: "",
    callDirection: "",
    callStatus: "",
    times: "",
    endResult: "",
  },
  {
    id: "3093003",
    name: "Belinda Bikes",
    isFavorite: true,
    callType: "",
    callDirection: "",
    callStatus: "",
    times: "",
    endResult: "",
  },
];

export const accountdata = [
  {
    title: "Profile settings",
    subList: [
      {
        title: "My profile",
        icon: images.avatar4,
        link: "/(user)/UserProfile",
      },
      {
        title: "Preferred address",
        icon: LocationPin,
        link: "/(account)/DeliveryAddress",
      },
      {
        title: "Currency",
        icon: Money3,
        link: "/(account)/SetCurrency",
      },
      {
        title: "Language",
        icon: Global,
        link: "/(account)/SetLanguage",
      },
      {
        title: "Security",
        icon: ScuritySafe,
        link: "/(user)/Security",
      },
      {
        title: "Notification settings",
        icon: NotificationSafe,
        link: "/(account)/SetNotification",
      },
    ],
  },
  {
    title: "Others",
    titleIcon: Icons.shopIcon,
    subList: [
      {
        title: "Support",
        icon: Support,
        link: "/(support)",
      },
      {
        title: "Terms of service",
        icon: Information,
        link: "/(support)/TermsOfService",
      },
      {
        title: "Logout",
        icon: Logout,
        link: "/(tabs)/Account",
      },
      {
        title: "Delete account",
        icon: UserRemove,
        link: "/(account)/DeleteAccount",
      },
    ],
  },
];

export const paymentMethod = [
  {
    id: 1,
    name: "Paystack",
    desc: "Complete your purchase by using one of the available options on Paystack",
    icon: Paystack,
  },
  {
    id: 2,
    name: "Flutterwave",
    desc: "Complete your purchase by using one of the available options on Flutterwave",
    icon: FlutterWave,
  },
];

export const savedBeneficiaries = [
  {
    name: "Adegoke Williams Mitchel",
    bank: "United Bank for Africa",
    accountNumber: "4567923458",
  },
  {
    name: "Benji Freya",
    bank: "Guarantee Trust Bank",
    accountNumber: "0097780276",
  },
  {
    name: "MarkVendi Pluto",
    bank: "Moniepoint MFB",
    accountNumber: "1357923058",
  },
];

export const likedProduct = [
  {
    id: 1,
    name: "Jollof",
    coverImage: images.newRice,
    seller: "Oma’s Kitchen",
  },
  {
    id: 2,
    name: "Electrician",
    coverImage: images.elect,
    seller: "Tochi Electrics",
  },
  {
    id: 3,
    name: "Zara summer 23 ",
    coverImage: images.zara,
    seller: "UC Shoes",
  },
];

export const fastSelling = [
  { id: 1, name: "Roses", coverImage: images.rose, seller: "Love story" },
  {
    id: 4,
    name: "laundry",
    coverImage: images.laundry,
    seller: "Clean and spar..",
  },
  {
    id: 5,
    name: "Full grilled..",
    coverImage: images.meat,
    seller: "Oma’s Kitchen",
  },
];

export const youmaylike = [
  {
    id: 1,
    name: "Jollof rice",
    coverImage: images.jollof,
    seller: "Love story",
  },
  {
    id: 4,
    name: "Iphone 16",
    coverImage: images.iphone,
    seller: "Clean and spar..",
  },
  {
    id: 5,
    name: "Generator S.",
    coverImage: images.gen,
    seller: "Tochi Elec...",
  },
  {
    id: 5,
    name: "Lexus 350",
    coverImage: images.lexux,
    seller: "Prestige W...",
  },
  { id: 5, name: "Ukwa", coverImage: images.ukwa, seller: "Oma’s Kitchen" },
  {
    id: 5,
    name: "Adidas Ultra..",
    coverImage: images.addidas,
    seller: "UC Footwears",
  },
  {
    id: 5,
    name: "Samsung G...",
    coverImage: images.samsung,
    seller: "Alvin`s Gadgets",
  },
  {
    id: 5,
    name: "Nike Air Ma..",
    coverImage: images.nike,
    seller: "UC Footwears",
  },
];

export const storeNearYou = [
  { id: 1, coverImage: images.store1, seller: "Love story" },
  { id: 4, coverImage: images.store2, seller: "Clean and spar.." },
  { id: 5, coverImage: images.store3, seller: "Oma’s Kitchen" },
];

export const homeCat = [
  {
    id: 1,
    category: "Vehicle",
    stores: 144,
    storeLogo: [images.lexux, images.elect, images.ukwa],
  },
  {
    id: 2,
    category: "Property",
    stores: 24,
    storeLogo: [images.samsung, images.elect, images.lexux],
  },
  {
    id: 3,
    category: "Phone & Tablet",
    stores: 12,
    storeLogo: [images.newRice, images.electrician, images.ukwa],
  },
  {
    id: 4,
    category: "Electronics",
    stores: 234,
    storeLogo: [images.meat, images.elect, images.ukwa],
  },
  {
    id: 5,
    category: "Home Appliances",
    stores: 3,
    storeLogo: [images.gen, images.lexux, images.iphone],
  },
  {
    id: 6,
    category: "Health & Beauty",
    stores: 21,
    storeLogo: [images.addidas, images.rose, images.gen],
  },
];

export const chats = [
  {
    id: 1,
    chatType: "official",
    name: "Official KudiCall",
    logo: images.klogo,
    verified: true,
    lastMessage:
      "New feature alert! We are always working to improve your experience on our app",
    isOnline: true,
    isOpen: false,
    workedAt: "",
  },
  {
    id: 2,
    chatType: "ai",
    name: "KudiCall AI",
    logo: images.klogo,
    verified: false,
    lastMessage:
      "New feature alert! We are always working to improve your experience on our app",
    isOnline: true,
    isOpen: false,
    workedAt: "",
  },
  // {
  //   id: 3,
  //   chatType: "user",
  //   name: "Oma`s kitchen",
  //   logo: images.avatar,
  //   verified: false,
  //   lastMessage: "I have what you are looking for, call me asap",
  //   isOnline: true,
  //   isOpen: false,
  //   workedAt: "",
  // },
  // {
  //   id: 4,
  //   chatType: "user",
  //   name: "Nneka Anyaoku",
  //   logo: images.avatar1,
  //   verified: false,
  //   lastMessage: "I have what you are looking for, call me asap",
  //   isOnline: true,
  //   isOpen: false,
  //   workedAt: "Oma`s kitchen",
  // },
  // {
  //   id: 5,
  //   chatType: "user",
  //   name: "Kolawole Ige",
  //   logo: images.avatar2,
  //   verified: false,
  //   lastMessage: "I have what you are looking for, call me asap",
  //   isOnline: true,
  //   isOpen: false,
  //   workedAt: "Oma`s kitchen",
  // },
  // {
  //   id: 6,
  //   chatType: "user",
  //   name: "Rashida Lawan",
  //   logo: images.avatar3,
  //   verified: false,
  //   lastMessage: "I have what you are looking for, call me asap",
  //   isOnline: false,
  //   isOpen: false,
  //   workedAt: "UC Gadget",
  // },
  // {
  //   id: 7,
  //   chatType: "user",
  //   name: "Ogechi Agu",
  //   logo: images.avatar4,
  //   verified: false,
  //   lastMessage:
  //     "New feature alert! We are always working to improve your experience on our app",
  //   isOnline: false,
  //   isOpen: false,
  //   workedAt: "",
  // },
  // {
  //   id: 8,
  //   chatType: "user",
  //   name: "Wariso Wariboko",
  //   logo: images.avatar5,
  //   verified: false,
  //   lastMessage:
  //     "New feature alert! We are always working to improve your experience on our app",
  //   isOnline: false,
  //   isOpen: true,
  //   workedAt: "",
  //   timestamp: new Date(Date.now() - 2 * 3600000), // 2 hours ago
  // },
  // {
  //   id: 9,
  //   chatType: "user",
  //   name: "Adeola Durojaiye",
  //   logo: images.rose,
  //   verified: false,
  //   lastMessage:
  //     "New feature alert! We are always working to improve your experience on our app",
  //   isOnline: false,
  //   isOpen: true,
  //   workedAt: "",
  //   timestamp: new Date(Date.now() - 5 * 3600000), // 5 hours ago
  // },
  // {
  //   id: 10,
  //   chatType: "user",
  //   name: "Chinedu Oduah",
  //   logo: images.electrician,
  //   verified: false,
  //   lastMessage:
  //     "New feature alert! We are always working to improve your experience on our app",
  //   isOnline: true,
  //   isOpen: true,
  //   workedAt: "",
  //   timestamp: new Date(Date.now() - 24 * 3600000), // 1 day ago
  // },
  // {
  //   id: 11,
  //   chatType: "user",
  //   name: "Bone Jones",
  //   logo: images.iphone,
  //   verified: false,
  //   lastMessage:
  //     "New feature alert! We are always working to improve your experience on our app",
  //   isOnline: true,
  //   isOpen: true,
  //   workedAt: "",
  //   timestamp: new Date(Date.now() - 3 * 24 * 3600000), // 3 days ago
  // },
  // {
  //   id: 12,
  //   chatType: "user",
  //   name: "Uzoma Nwabueze",
  //   logo: images.laundry,
  //   verified: false,
  //   lastMessage:
  //     "New feature alert! We are always working to improve your experience on our app",
  //   isOnline: true,
  //   isOpen: true,
  //   workedAt: "",
  //   timestamp: new Date(Date.now() - 7 * 24 * 3600000), // 7 days ago
  // },
];

export const allMessages = [
  // Common messages or AI chat
  {
    id: "1",
    sender: "user",
    type: "text",
    text: "Hi",
    chatType: "ai",
    timestamp: new Date("2025-6-20"),
  },
  {
    id: "101",
    sender: "ai",
    type: "text",
    text: "Hi, how may I help you today?",
    chatType: "ai",
    timestamp: new Date("2025-6-20"),
  },
  {
    id: "123",
    sender: "user",
    type: "text",
    text: "I’m looking for balls",
    chatType: "ai",
    timestamp: new Date("2025-6-20"),
  },
  {
    id: "2",
    sender: "ai",
    type: "suggestion",
    text: "I found these contacts, stores, and products related to your search query",
    chatType: "ai",
    timestamp: new Date(),
    data: {
      products: [
        {
          product: {
            id: 6,
            store_id: 1004,
            product_name: "Ofe Akwu Rice",
            price: 3.0,
            image_id: "ofe-akwurice-2",
            category_id: 2,
            category_name: "Restaurants & Food",
            status: "Available",
            description:
              "Special dish of rice and palm nut sauce with goat meat and spices",
          },
          images: [
            {
              url: "https://imgs.search.brave.com/G5cnFihB2iNusHMhwdKuLqlBWlXLhn7X3LLX_f_LW9k/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWct/Z2xvYmFsLmNwY2Ru/LmNvbS9yZWNpcGVz/LzRiN2I4MTE3NzEy/MDhjODAvMzAweDIy/MGYwLjVfMC41MDAx/MDVfMS4wcTgwL2Jh/bmdhLXN0ZXctb2Zl/LWFrd3UtcmVjaXBl/LW1haW4tcGhvdG8u/anBn",
            },
          ],
        },

        {
          product: {
            id: 7,
            store_id: 1005,
            product_name: "Jollof Rice",
            price: 1.9,
            image_id: "jollof-repeat-1",
            category_id: 2,
            category_name: "Restaurants & Food",
            status: "Available",
            description:
              "Classic jollof rice served with fried plantain and grilled chicken",
          },
          images: [
            {
              url: "https://imgs.search.brave.com/vcFgyjskIRxSk2NE69YPWmVzO40KBIZJEj5-bc-TOQ0/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly90NC5m/dGNkbi5uZXQvanBn/LzEyLzk0LzA2LzAz/LzM2MF9GXzEyOTQw/NjAzODZfSmtHejhE/NlY0cFlPbHZESzVw/R0lrUXd2QWR5a0Vr/Y1IuanBn",
            },
          ],
        },
      ],
      contacts: [
        {
          id: 1,
          name: "Oma's Egusi",
          callType: 0,
          callDirection: "incoming",
          callStatus: "missed",
          times: 3,
          endResult: "Payment confirmed",
        },
        {
          id: 2,
          name: "Egusi Point",
          callType: 0,
          callDirection: "incoming",
          callStatus: "missed",
          times: 1,
          endResult: "",
        },
        {
          id: 3,
          name: "Food Court",
          callType: 1,
          callDirection: "outgoing",
          callStatus: "answered",
          times: 0,
          endResult: "",
        },
      ],
      stores: [
        {
          id: 3,
          name: "Oma’s Egusi",
          distance: 5,
          price: "6,000",
          rating: 4.5,
          remark: [
            { id: 5, label: "Most called", iconId: 1 },
            { id: 6, label: "Fast response", iconId: 2 },
          ],
        },
        {
          id: 1,
          name: "Fresh fruits",
          distance: 7,
          price: "3,000",
          rating: 0,
          remark: [
            { id: 1, label: "Open", iconId: 3 },
            { id: 2, label: "Fast response", iconId: 2 },
          ],
        },
      ],
    },
  },

  // Vendor chat messages
  {
    id: "40",
    sender: "user",
    type: "order",
    chatType: "user",
    timestamp: new Date("2025-06-20"),
    data: {
      orderId: "#123456",
      price: 4000,
      itemCount: 5,
      status: "not paid",
    },
  },
  {
    id: "41",
    sender: "vendor",
    type: "order",
    chatType: "user",
    timestamp: new Date("2025-07-10"),
    data: {
      orderId: "#123456",
      price: 4000,
      itemCount: 5,
      status: "not paid",
    },
  },
  {
    id: "3",
    sender: "user",
    type: "text",
    chatType: "user",
    text: "Could you still reduce the price of that modern sports shoe to $89?",
    timestamp: new Date(),
  },
  {
    id: "301",
    sender: "vendor",
    type: "text",
    chatType: "user",
    text: "Hi, I have the item you are looking for in black, red and gray. Call me, I’ll give you at the best price",
    timestamp: new Date(),
  },
  {
    id: "3000",
    sender: "system",
    type: "system",
    chatType: "user",
    text: "You started a video call",
    timestamp: new Date("2025-07-10"),
  },
  {
    id: "300",
    sender: "user",
    type: "text",
    chatType: "user",
    text: "Alright, I will pay for it now",
    timestamp: new Date(),
  },
  {
    id: "3200",
    sender: "system",
    type: "system",
    chatType: "user",
    text: "You paid for your order",
    timestamp: new Date(),
  },
  {
    id: "4",
    sender: "user",
    type: "order",
    chatType: "user",
    timestamp: new Date(),
    data: {
      orderId: "#123456",
      price: 4000,
      itemCount: 5,
      status: "paid",
    },
  },
  {
    id: "331",
    sender: "vendor",
    type: "text",
    chatType: "user",
    text: "",
    pImage: images.rose,
    timestamp: new Date(),
  },
  {
    id: "3301",
    sender: "vendor",
    type: "text",
    chatType: "user",
    text: "Hi, I have the item you are looking for in black, red and gray. Call me, I’ll give you at the best price",
    timestamp: new Date(),
  },
  {
    id: "33",
    sender: "user",
    type: "map",
    chatType: "user",
    text: "Click to open Google map",
    timestamp: new Date(),
  },
  {
    id: "32010",
    sender: "system",
    type: "system",
    chatType: "user",
    text: "Order #123456 is delivered",
    timestamp: new Date(),
    stilActive: false,
  },
  {
    id: "01",
    sender: "user",
    type: "map",
    chatType: "user",
    text: "Use this to find me",
    timestamp: new Date(),
    endBy: "03:30AM",
    stilActive: false,
  },
  {
    id: "330",
    sender: "user",
    type: "map",
    chatType: "user",
    text: "",
    timestamp: new Date(),
    endBy: "08:30AM",
    stilActive: true,
  },
  {
    id: "6",
    sender: "user",
    type: "audio",
    chatType: "user",
    timestamp: new Date(),
    data: {
      duration: "02:05",
      url: "https://example.com/audio.mp3",
      isMp3: false,
    },
  },
  {
    id: "62",
    sender: "user",
    type: "audio",
    chatType: "user",
    timestamp: new Date(),
    data: {
      duration: "02:05",
      url: "https://example.com/audio.mp3",
      isMp3: true,
    },
  },
  {
    id: "7",
    sender: "vendor",
    type: "payment",
    chatType: "user",
    timestamp: new Date("2025-4-20"),
    data: {
      status: "not paid",
      amount: 4000,
      orderId: "123456",
    },
  },
  {
    id: "32190",
    sender: "system",
    type: "system",
    chatType: "user",
    text: "You declined Oma`s kitchen request",
    timestamp: new Date(),
    stilActive: false,
  },
  {
    id: "72",
    sender: "vendor",
    type: "payment",
    chatType: "user",
    timestamp: new Date(),
    data: {
      status: "paid",
      amount: 4000,
      orderId: "123456",
    },
  },
  {
    id: "34010",
    sender: "system",
    type: "system",
    chatType: "user",
    text: "You sent money to Oma’s Kitchen",
    timestamp: new Date(),
    stilActive: false,
  },
  {
    id: "71",
    sender: "vendor",
    type: "payment",
    chatType: "user",
    timestamp: new Date(),
    data: {
      status: "paid",
      amount: 4000,
      orderId: "123456",
    },
  },

  {
    id: "500",
    sender: "official",
    type: "text",
    chatType: "official",
    text: "We are launching a new feature this friday July 24, 2024. ",
    timestamp: new Date(),
  },
];

export const countryData: CountryN[] = [
  {
    id: 1,
    country: "Nigeria",
    iso: "NG",
    state: [
      {
        id: 1,
        name: "Abia",
        cities: [
          "Umuahia",
          "Aba",
          "Ohafia",
          "Arochukwu",
          "Isuikwuato",
          "Bende",
          "Ngwa",
          "Ukwa",
          "Ikwuano",
          "Osisioma",
          "Obingwa",
          "Ugwunagbo",
        ],
      },
      {
        id: 2,
        name: "Adamawa",
        cities: [
          "Yola",
          "Mubi",
          "Jimeta",
          "Numan",
          "Ganye",
          "Gombi",
          "Maiha",
          "Michika",
          "Song",
          "Demsa",
          "Lamurde",
          "Fufore",
        ],
      },
      {
        id: 3,
        name: "Akwa Ibom",
        cities: [
          "Uyo",
          "Ikot Ekpene",
          "Eket",
          "Oron",
          "Abak",
          "Ikot Abasi",
          "Etinan",
          "Itu",
          "Nsit Ubium",
          "Ibeno",
          "Ibiono Ibom",
          "Essien Udim",
        ],
      },
      {
        id: 4,
        name: "Anambra",
        cities: [
          "Awka",
          "Onitsha",
          "Nnewi",
          "Obosi",
          "Ozubulu",
          "Aguata",
          "Ihiala",
          "Ekwulobia",
          "Uli",
          "Oraifite",
          "Nkpor",
          "Ogidi",
        ],
      },
      {
        id: 5,
        name: "Bauchi",
        cities: [
          "Bauchi",
          "Azare",
          "Misau",
          "Darazo",
          "Tafawa Balewa",
          "Ningi",
          "Jama’are",
          "Gamawa",
          "Alkaleri",
          "Bogoro",
          "Katagum",
          "Itas/Gadau",
        ],
      },
      {
        id: 6,
        name: "Bayelsa",
        cities: [
          "Yenagoa",
          "Brass",
          "Ogbia",
          "Nembe",
          "Ekeremor",
          "Sagbama",
          "Southern Ijaw",
          "Kolokuma/Opokuma",
        ],
      },
      {
        id: 7,
        name: "Benue",
        cities: [
          "Makurdi",
          "Gboko",
          "Otukpo",
          "Katsina-Ala",
          "Vandeikya",
          "Oju",
          "Tarka",
          "Guma",
          "Buruku",
          "Logo",
          "Ukum",
          "Agatu",
        ],
      },
      {
        id: 8,
        name: "Borno",
        cities: [
          "Maiduguri",
          "Biu",
          "Chibok",
          "Damboa",
          "Gwoza",
          "Kaga",
          "Konduga",
          "Ngala",
          "Kukawa",
          "Askira/Uba",
          "Jere",
          "Shani",
        ],
      },
      {
        id: 9,
        name: "Cross River",
        cities: [
          "Calabar",
          "Ogoja",
          "Ikom",
          "Obudu",
          "Ugep",
          "Akamkpa",
          "Yakurr",
          "Abi",
          "Etung",
          "Bekwara",
          "Boki",
          "Biase",
        ],
      },
      {
        id: 10,
        name: "Delta",
        cities: [
          "Asaba",
          "Warri",
          "Sapele",
          "Agbor",
          "Ughelli",
          "Ozoro",
          "Kwale",
          "Burutu",
          "Patani",
          "Oleh",
          "Ogwashi-Uku",
          "Bomadi",
        ],
      },
      {
        id: 11,
        name: "Ebonyi",
        cities: [
          "Abakaliki",
          "Afikpo",
          "Onueke",
          "Ezza",
          "Ikwo",
          "Izzi",
          "Ohaukwu",
          "Ohaozara",
          "Ivo",
          "Ebonyi",
          "Ishielu",
          "Ezza North",
        ],
      },
      {
        id: 12,
        name: "Edo",
        cities: [
          "Benin City",
          "Ekpoma",
          "Auchi",
          "Uromi",
          "Irrua",
          "Sabongida-Ora",
          "Ubiaja",
          "Ewu",
          "Fugar",
          "Owan",
          "Agenebode",
          "Etsako",
        ],
      },
      {
        id: 13,
        name: "Ekiti",
        cities: [
          "Ado-Ekiti",
          "Ikere",
          "Ise",
          "Omuo",
          "Ifaki",
          "Efon",
          "Aramoko",
          "Ijero",
          "Oye",
          "Emure",
          "Ikole",
          "Ilawe",
        ],
      },
      {
        id: 14,
        name: "Enugu",
        cities: [
          "Enugu",
          "Nsukka",
          "Agbani",
          "Udi",
          "Oji River",
          "Awgu",
          "Ngwo",
          "Ezeagu",
          "Emene",
          "Nike",
          "Nkanu",
          "Igbo-Etiti",
        ],
      },
      {
        id: 15,
        name: "Gombe",
        cities: [
          "Gombe",
          "Kaltungo",
          "Billiri",
          "Dukku",
          "Yamaltu",
          "Balanga",
          "Akko",
          "Funakaye",
          "Kwami",
          "Shongom",
          "Nafada",
        ],
      },
      {
        id: 16,
        name: "Imo",
        cities: [
          "Owerri",
          "Orlu",
          "Okigwe",
          "Mbano",
          "Mbaise",
          "Oguta",
          "Nkwerre",
          "Aboh",
          "Ohaji",
          "Isiala",
          "Ehime",
          "Obowo",
        ],
      },
      {
        id: 17,
        name: "Jigawa",
        cities: [
          "Dutse",
          "Hadejia",
          "Gumel",
          "Kazaure",
          "Birnin Kudu",
          "Ringim",
          "Garki",
          "Gwiwa",
          "Babura",
          "Maigatari",
          "Taura",
          "Miga",
        ],
      },
      {
        id: 18,
        name: "Kaduna",
        cities: [
          "Kaduna",
          "Zaria",
          "Kafanchan",
          "Saminaka",
          "Kagoro",
          "Birnin Gwari",
          "Sabon Tasha",
          "Kujama",
          "Zonkwa",
          "Jema'a",
          "Ikara",
          "Lere",
        ],
      },
      {
        id: 19,
        name: "Kano",
        cities: [
          "Kano",
          "Wudil",
          "Gwarzo",
          "Rano",
          "Bichi",
          "Gaya",
          "Tarauni",
          "Ungogo",
          "Dambatta",
          "Tofa",
          "Sumaila",
          "Kunchi",
        ],
      },
      {
        id: 20,
        name: "Katsina",
        cities: [
          "Katsina",
          "Daura",
          "Funtua",
          "Malumfashi",
          "Bakori",
          "Dutsin-Ma",
          "Kankia",
          "Mani",
          "Jibia",
          "Batagarawa",
          "Kafur",
          "Zango",
        ],
      },
      {
        id: 21,
        name: "Kebbi",
        cities: [
          "Birnin Kebbi",
          "Argungu",
          "Yauri",
          "Zuru",
          "Koko",
          "Bagudo",
          "Jega",
          "Suru",
          "Aliero",
          "Shanga",
          "Ngaski",
          "Maiyama",
        ],
      },
      {
        id: 22,
        name: "Kogi",
        cities: [
          "Lokoja",
          "Okene",
          "Idah",
          "Ankpa",
          "Ajaokuta",
          "Kabba",
          "Oguma",
          "Dekina",
          "Anyigba",
          "Obajana",
          "Isanlu",
          "Mopa",
        ],
      },
      {
        id: 23,
        name: "Kwara",
        cities: [
          "Ilorin",
          "Offa",
          "Omu-Aran",
          "Jebba",
          "Lafiagi",
          "Patigi",
          "Share",
          "Kaiama",
          "Bode Saadu",
          "Okuta",
          "Ilesha Baruba",
          "Malete",
        ],
      },
      {
        id: 24,
        name: "Lagos",
        cities: [
          "Ikeja",
          "Ikorodu",
          "Epe",
          "Badagry",
          "Lagos Island",
          "Yaba",
          "Ajah",
          "Surulere",
          "Victoria Island",
          "Iyana Ipaja",
          "Oshodi",
          "Alimosho",
        ],
      },
      {
        id: 25,
        name: "Nasarawa",
        cities: [
          "Lafia",
          "Keffi",
          "Akwanga",
          "Karu",
          "Doma",
          "Nasarawa",
          "Toto",
          "Wamba",
          "Obi",
          "Kokona",
          "Awe",
          "Andaha",
        ],
      },
      {
        id: 26,
        name: "Niger",
        cities: [
          "Minna",
          "Suleja",
          "Bida",
          "Kontagora",
          "Mokwa",
          "Zungeru",
          "Agaie",
          "Katcha",
          "Auna",
          "Lapai",
          "Rijau",
          "Bosso",
        ],
      },
      {
        id: 27,
        name: "Ogun",
        cities: [
          "Abeokuta",
          "Ijebu Ode",
          "Sagamu",
          "Ota",
          "Ifo",
          "Ijebu Igbo",
          "Ago Iwoye",
          "Owode",
          "Ilaro",
          "Remo",
          "Obafemi Owode",
          "Imeko",
        ],
      },
      {
        id: 28,
        name: "Ondo",
        cities: [
          "Akure",
          "Ondo",
          "Owo",
          "Ikare",
          "Odigbo",
          "Okitipupa",
          "Igbokoda",
          "Ifedore",
          "Idanre",
          "Irele",
          "Ilaje",
          "Ese Odo",
        ],
      },
      {
        id: 29,
        name: "Osun",
        cities: [
          "Osogbo",
          "Ife",
          "Ilesa",
          "Ede",
          "Ikirun",
          "Iwo",
          "Ejigbo",
          "Gbongan",
          "Ipetu",
          "Ikire",
          "Modakeke",
          "Oke Ila",
        ],
      },
      {
        id: 30,
        name: "Oyo",
        cities: [
          "Ibadan",
          "Ogbomoso",
          "Oyo",
          "Iseyin",
          "Saki",
          "Igboho",
          "Eruwa",
          "Okeho",
          "Igbeti",
          "Lalupon",
          "Igboora",
          "Tede",
        ],
      },
      {
        id: 31,
        name: "Plateau",
        cities: [
          "Jos",
          "Barkin Ladi",
          "Pankshin",
          "Langtang",
          "Shendam",
          "Mangu",
          "Riyom",
          "Bokkos",
          "Qua’an Pan",
          "Wase",
          "Kanam",
          "Jos North",
        ],
      },
      {
        id: 32,
        name: "Rivers",
        cities: [
          "Port Harcourt",
          "Bonny",
          "Ahoada",
          "Degema",
          "Omoku",
          "Eleme",
          "Okrika",
          "Bori",
          "Abonnema",
          "Buguma",
          "Opobo",
          "Oyigbo",
        ],
      },
      {
        id: 33,
        name: "Sokoto",
        cities: [
          "Sokoto",
          "Tambuwal",
          "Gwadabawa",
          "Binji",
          "Yabo",
          "Rabah",
          "Illela",
          "Shagari",
          "Gada",
          "Wurno",
          "Tureta",
          "Kware",
        ],
      },
      {
        id: 34,
        name: "Taraba",
        cities: [
          "Jalingo",
          "Wukari",
          "Bali",
          "Takum",
          "Ibi",
          "Gembu",
          "Serti",
          "Kumi",
          "Zing",
          "Mutum Biyu",
          "Yorro",
          "Ussa",
        ],
      },
      {
        id: 35,
        name: "Yobe",
        cities: [
          "Damaturu",
          "Potiskum",
          "Nguru",
          "Gashua",
          "Geidam",
          "Buni Yadi",
          "Fika",
          "Gujba",
          "Yunusari",
          "Jakusko",
          "Machina",
          "Nangere",
        ],
      },
      {
        id: 36,
        name: "Zamfara",
        cities: [
          "Gusau",
          "Kaura Namoda",
          "Talata Mafara",
          "Gummi",
          "Anka",
          "Zurmi",
          "Shinkafi",
          "Maru",
          "Bungudu",
          "Bukkuyum",
          "Tsafe",
          "Maradun",
        ],
      },
    ],
  },
];

export const productStatus = [
  {
    label: "Available",
    value: "Available",
  },
  {
    label: "Out of Stock",
    value: "Out of stock",
  },
];

export const ProductCategories = [
  { id: 1, label: "Trending", icon: Trending, url: "", available: 12 },
  { id: 2, label: "Vehicles", icon: Vehicle, url: "", available: 3 },
  { id: 3, label: "Property", icon: Property, url: "", available: 1 },
  { id: 4, label: "Phones & Tablets", icon: Phones, url: "", available: 120 },
  { id: 5, label: "Electronics", icon: Electronics, url: "", available: 100 },
  {
    id: 6,
    label: "Home Appliances",
    icon: HomeAppliances,
    url: "",
    available: 45,
  },
  {
    id: 7,
    label: "Health & Beauty",
    icon: HealthBeauty,
    url: "",
    available: 81,
  },
  { id: 8, label: "Fashion", icon: Fashion, url: "", available: 320 },
  {
    id: 9,
    label: "Sports, Art & Outdoors",
    icon: Sports,
    url: "",
    available: 30,
  },
  { id: 10, label: "Jobs", icon: Jobs, url: "", available: 30 },
  { id: 11, label: "Services", icon: Services, url: "", available: 30 },
  { id: 12, label: "Babies & Kidies", icon: Babies, url: "", available: 10 },
  { id: 13, label: "Pets", icon: Pets, url: "", available: 30 },
  { id: 14, label: "Agriculture & Food", icon: Agric, url: "", available: 243 },
  {
    id: 15,
    label: "Commercial equipment",
    icon: Commercial,
    url: "",
    available: 30,
  },
  {
    id: 16,
    label: "Repair & Construction",
    icon: RepairConstruct,
    url: "",
    available: 0,
  },
];

export const kudiBookTaxonomy = [
  {
    id: 1,
    category: "Food",
    values: [
      {
        id: "994nnjn747",
        name: "Chijioke Okeke",
        featured: images.abacha,
        online: true,
      },
      {
        id: "ujfnjmnvj",
        name: "Goinbo Werinipre",
        featured: Icons.beans,
        online: true,
      },
      {
        id: "9ujecjn747",
        name: "Adanma Kalio",
        featured: Icons.rice,
        online: false,
      },
    ],
  },
  {
    id: 2,
    category: "Beauty and skincare",
    values: [
      {
        id: "scsdfbm",
        name: "Inengite Awolowo",
        featured: Icons.sofa,
        online: true,
      },
      {
        id: "88urtdn",
        name: "Kemi Babalola",
        featured: Icons.tv,
        online: true,
      },
      {
        id: "88urthhdn",
        name: "Kemi Babalola",
        featured: Icons.tv,
        online: true,
      },
    ],
  },
  {
    id: 3,
    category: "Phones and Tablets",
    values: [
      {
        id: "olkhbvfdsa",
        name: "Adeola Akinyemi",
        featured: Icons.keycamera,
        online: false,
      },
      {
        id: "23hhykj7343",
        name: "Funke Jegede",
        featured: Icons.candles,
        online: true,
      },
    ],
  },
];

export const appData = {
  appLogo:
    "https://res.cloudinary.com/dlmrfu7uw/image/upload/v1756483306/logi_ntnks1.png",
  rawProfile:
    "https://res.cloudinary.com/dlmrfu7uw/image/upload/v1756479055/image_3_lcnwzt.png",
  rice: "https://res.cloudinary.com/dlmrfu7uw/image/upload/v1756488572/rice_wfua7k.jpg",
};

export const moreVerticalOptions = [
  {
    id: 1,
    label: "Request money",
    action: "request_money",
    icon: <DollarSignIcon />,
  },
  {
    id: 2,
    label: "Send money",
    action: "send_money",
    icon: <DollarSignIcon />,
  },
  {
    id: 3,
    label: "View Profile",
    action: "view_profile",
    icon: <UserCircleIcon />,
  },
  { id: 4, label: "Shared files", action: "shared_files", icon: <FileIcon2 /> },
  { id: 5, label: "My cart", action: "my_cart", icon: <CartNewIcon /> },
  { id: 6, label: "Block", action: "block", icon: <BlockIcon /> },
];

export const officialMoreVerticalOptions = [
  { id: 1, label: "View profile", action: "view_profile" },
  { id: 2, label: "Shared files", action: "shared_files" },
];

export const liveLocationVerticalOptions = [
  { id: 1, label: "Satellite view", action: "satellite_view" },
  { id: 2, label: "Map view", action: "map_view" },
  { id: 3, label: "Terrain view", action: "terrain_view" },
  { id: 4, label: "Show  traffic", action: "show_traffic" },
];

export const fileDetailsOption = [
  { id: 1, label: "Show in chat", action: "show_in_chat" },
  { id: 2, label: "Forward", action: "forward" },
  { id: 3, label: "Delete for me", action: "delete_for_me" },
];

export const revenueData = [
  { value: 10, label: "Mon" },
  { value: 25, label: "Tue" },
  { value: 40, label: "Wed" },
  { value: 35, label: "Thur" },
  { value: 50, label: "Fri" },
  { value: 50, label: "Sat" },
  { value: 10, label: "Sun" },
];
export const topSelling = [
  {
    productName: "Egusi",
    amount: "200",
    quantity: "200",
    revenue: "600,000",
    change: "+2%",
  },
  {
    productName: "Jollof rice",
    amount: "200",
    quantity: "200",
    revenue: "600,000",
    change: "-2%",
  },
  {
    productName: "Fisherman soup",
    amount: "200",
    quantity: "200",
    revenue: "600,000",
    change: "+2%",
  },
  {
    productName: "Porridge yam",
    amount: "200",
    quantity: "200",
    revenue: "600,000",
    change: "+2%",
  },
  {
    productName: "Vegetable soup",
    amount: "200",
    quantity: "200",
    revenue: "600,000",
    change: "+2%",
  },
];
export const lineData = [
  { value: 10, label: "Mon" },
  { value: 25, label: "Tue" },
  { value: 40, label: "Wed" },
  { value: 35, label: "Thu" },
  { value: 50, label: "Fri" },
  { value: 50, label: "Sat" },
  { value: 10, label: "Sun" },
];

export const barData = [
  {
    value: 40,
    label: "Mon",
    spacing: 2,
    labelWidth: 30,
    labelTextStyle: { color: "gray" },
    frontColor: "#0D5FB0",
  },
  { value: 20, frontColor: "#007E70" },
  {
    value: 50,
    label: "Tue",
    spacing: 2,
    labelWidth: 30,
    labelTextStyle: { color: "gray" },
    frontColor: "#0D5FB0",
  },
  { value: 40, frontColor: "#007E70" },
  {
    value: 75,
    label: "Wed",
    spacing: 2,
    labelWidth: 30,
    labelTextStyle: { color: "gray" },
    frontColor: "#0D5FB0",
  },
  { value: 25, frontColor: "#007E70" },
  {
    value: 30,
    label: "Thu",
    spacing: 2,
    labelWidth: 30,
    labelTextStyle: { color: "gray" },
    frontColor: "#0D5FB0",
  },
  { value: 20, frontColor: "#007E70" },
  {
    value: 60,
    label: "Fri",
    spacing: 2,
    labelWidth: 30,
    labelTextStyle: { color: "gray" },
    frontColor: "#0D5FB0",
  },
  { value: 40, frontColor: "#007E70" },
  {
    value: 65,
    label: "Sat",
    spacing: 2,
    labelWidth: 30,
    labelTextStyle: { color: "gray" },
    frontColor: "#0D5FB0",
  },
  { value: 30, frontColor: "#007E70" },
  {
    value: 65,
    label: "Sun",
    spacing: 2,
    labelWidth: 30,
    labelTextStyle: { color: "gray" },
    frontColor: "#0D5FB0",
  },
  { value: 30, frontColor: "#007E70" },
];
