// src/Components/Layout/Layout.jsx

import NavBar from '../NavBar/NavBar';
import Footer from '../Footer/Footer';
import PropTypes from 'prop-types';

const HomeLayout = ({ children }) => {
    return (
        <>
            <NavBar />
            <main>{children}</main>
            <Footer />
        </>
    );
};

HomeLayout.propTypes = {
    children: PropTypes.node,
};

export default HomeLayout;
