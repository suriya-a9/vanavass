import exploreOrchard from "../../assets/images/explore-orchard.webp";
import explorePool from "../../assets/images/explore-pool.webp";
import exploreViewpoint from "../../assets/images/explore-viewpoint.webp";
import roomMudhouse from "../../assets/images/room-mudhouse.webp";
import roomDormitory from "../../assets/images/room-dormitory.webp";
import roomPremium from "../../assets/images/room-premium.webp";
import offerNature from "../../assets/images/offer-nature.webp";
import offerSerenity from "../../assets/images/offer-serenity.webp";
import avatarNavin from "../../assets/images/avatar-navin.webp";
import avatarKavya from "../../assets/images/avatar-kavya.webp";

export const RESORT = {
    name: "Vanavass Resort",
    phone: "+91 83009 29892",
    phoneHref: "tel:+918300929892",
    email: "vanavassresort@gmail.com",
    address: "Pius Nagar, Kanthaloor Road, Keezhanthoor, Idukki, Kerala 685620",
    addressLines: ["Pius Nagar, Kanthaloor Road", "Keezhanthoor, Idukki", "Kerala 685620"],
    tagline: "A nature-led resort in Kanthaloor, Idukki, surrounded by the scenic landscapes of the Western Ghats.",
};

export const NAV_LINKS = [
    { label: "Home", id: "home" },
    { label: "About", id: "about" },
    { label: "Rooms", id: "rooms" },
    { label: "Offers", id: "offers" },
    { label: "Gallery", id: "explore" },
    { label: "Contact", id: "contact" },
];

export const PARTNERS = ["makemytrip.com", "Tripadvisor.in"];

export const BOOKING_TABS = [
    { label: "Hotel", icon: "hotel", rooms: ["Premium room"] },
    { label: "Cabins", icon: "cabin", rooms: ["Premium mud house stay"] },
    { label: "Doms", icon: "dorm", rooms: ["Premium dormitory"] },
];

export const EXPLORE_ITEMS = [
    {
        tag: "Swim & unwind",
        title: "Natural Pool & Waterfalls",
        text: "Refresh yourself in our serene natural pool, followed by a visit to nearby waterfalls for a rejuvenating experience in nature\u2019s embrace.",
        image: explorePool,
        featured: true,
    },
    {
        tag: "Farm visit",
        title: "Fruits and Apple Farm Visit",
        text: "Walk through the orchards and pick fruit straight from the tree.",
        image: exploreOrchard,
    },
    {
        tag: "Trek",
        title: "Mountain Trekking & Viewpoint",
        text: "Hike up to an open viewpoint over the Western Ghats.",
        image: exploreViewpoint,
    },
];

export const ROOMS = [
    {
        title: "Premium mud house stay",
        meta: "Room size: 160 sq ft \u00b7 3 guests",
        text: "Those seeking a unique, eco-friendly experience with a rustic charm, while enjoying modern comforts in the heart of nature.",
        image: roomMudhouse,
    },
    {
        title: "Premium dormitory",
        meta: "Room size: 550 sq ft \u00b7 13 guests",
        text: "Large groups or families seeking a spacious and comfortable retreat with all the amenities needed for a memorable stay in nature\u2019s lap.",
        image: roomDormitory,
    },
    {
        title: "Premium room",
        meta: "Room size: 135 sq ft \u00b7 3 guests",
        text: "Families, groups, or anyone seeking extra comfort and space in a serene, nature-filled setting.",
        image: roomPremium,
    },
];

export const DINING_HOURS = [
    { name: "Breakfast", time: "7:30 \u2013 10:30" },
    { name: "Lunch on the terrace", time: "12:30 \u2013 14:30" },
    { name: "Dinner", time: "18:30 \u2013 21:30" },
];

export const OFFERS = [
    {
        title: "Nature at its best",
        text: "From misty hills to sprawling plantations, Kerala is a nature lover\u2019s paradise.",
        image: offerNature,
    },
    {
        title: "Escape to nature\u2019s serenity",
        text: "Wooden cottages, green lawns and pool vibes.",
        image: offerSerenity,
    },
];

export const AMENITIES = [
    { label: "Business Services", icon: "briefcase" },
    { label: "Concierge", icon: "key" },
    { label: "Digital Check-In", icon: "phone" },
    { label: "Fitness Center", icon: "dumbbell" },
    { label: "Free Internet Access", icon: "wifi" },
    { label: "Free Parking", icon: "parking" },
    { label: "Laundry", icon: "laundry" },
    { label: "Meeting Facilities", icon: "users" },
    { label: "Self-Parking", icon: "car" },
    { label: "Valet Parking", icon: "valet" },
    { label: "Pool", icon: "pool" },
    { label: "Resort Property", icon: "palm" },
    { label: "Restaurant On-Site", icon: "restaurant" },
    { label: "Room Service", icon: "cloche" },
    { label: "Spa", icon: "spa" },
];

const REVIEW_TEXT =
    "Vanavass Resort offers a variety of enriching activities that let guests immerse themselves in the natural beauty and cultural richness of Kanthaloor and the surrounding Western Ghats.";

export const REVIEWS = [
    { name: "Navin", place: "Madurai, Tamil Nadu", avatar: avatarNavin, text: REVIEW_TEXT },
    { name: "Kavya", place: "Coimbatore, Tamil Nadu", avatar: avatarKavya, text: REVIEW_TEXT },
];

export const FOOTER_COLUMNS = [
    { title: "HOTEL", links: ["Rooms & suites", "Dining", "Spa", "Gift vouchers"] },
    { title: "FOLLOW", links: ["Instagram", "Journal", "Careers"] },
];