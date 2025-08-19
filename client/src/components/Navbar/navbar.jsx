import React, { useEffect, useState } from "react";
import PersonIcon from '@mui/icons-material/Person';
import { Link } from "react-router-dom";
import Dropdown from 'react-bootstrap/Dropdown';
import "./navbar.scss";
import useFetch from "../../hooks/useFetch";
import axios from "axios";

const Navbar = () => {

    const [user, setUser] = useState(null);

    const token = localStorage.getItem('user');
    const parsedToken = token ? JSON.parse(token) : null;
    const jwt = parsedToken?.jwt;

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (token) {
                    const result = await axios(
                        `http://localhost:1337/api/users/me`,
                        {
                            headers: {
                                Authorization: `bearer ${jwt}`,
                            },
                        }
                    );
                    setUser(result.data);
                }
            } catch (error) {

            }
        };
        fetchData();
    }, []);

    if (token) {
        return (
            <div className="navbar">
                <div className="wrapper">
                    <div className="left">
                        <div className="item">
                            <Link className="link" to="/">Dashboard</Link>
                        </div>
                        <div className="item">
                            <Link className="link" to="/sarcini">Sarcini</Link>
                        </div>
                        <div className="item">
                            <Link className="link" to="/plati">Plati</Link>
                        </div>
                        {user?.Rol === "Proprietar" ? (
                            <>
                                <div className="item">
                                    <Link className="link" to="/proprietati">Proprietati</Link>
                                </div>
                                <div className="item">
                                    <Link className="link" to="/angajati">Angajati</Link>
                                </div>
                            </>
                        ) :
                            <div className="item">
                                <Link className="link" to="/angajati">Colaboratori</Link>
                            </div>
                        }
                    </div>
                    <div className="right">
                        <Dropdown>
                            {user?.Rol}: {user?.username}
                            <Dropdown.Toggle variant="transparent" id="dropdown" className="account">
                                <PersonIcon />
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                                {/* <Dropdown.Item href="/login">Login</Dropdown.Item> */}
                                <Dropdown.Item href="/profil">Profil</Dropdown.Item>
                                <Dropdown.Item href="/logout">Logout</Dropdown.Item>
                                
                                {/* {user?.Rol === "Proprietar" && (
                                    <Dropdown.Item href="/proprietati">Proprietati</Dropdown.Item>
                                )} */}
                            </Dropdown.Menu>
                        </Dropdown>
                    </div>
                </div>
            </div>
        );
    }
};

export default Navbar;
