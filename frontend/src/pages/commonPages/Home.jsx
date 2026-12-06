import Header from "../../layout/Header";
import Footer from "../../layout/Footer";
import Hero from "../../components/home/Hero";
import Gratitude from "../../components/home/Gratitude";
import About from "../../components/home/About";
import Explore from "../../components/home/Explore";
import Rooms from "../../components/home/Rooms";
import Dining from "../../components/home/Dining";
import Offers from "../../components/home/Offers";
import Amenities from "../../components/home/Amenities";
import BookingBand from "../../components/home/BookingBand";
import Reviews from "../../components/home/Reviews";
import Testimonial from "../../components/home/Testimonial";

const Home = () => {
    return (
        <>
            <Header />
            <main>
                <Hero />
                <Gratitude />
                <About />
                <Explore />
                <Rooms />
                <Dining />
                <Offers />
                <Amenities />
                <BookingBand />
                <Reviews />
                <Testimonial />
            </main>
            <Footer />
        </>
    );
};

export default Home;