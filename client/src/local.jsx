import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const storeUser = (data) => {
    localStorage.setItem("user", JSON.stringify({
        jwt: data.jwt,
        userID: data.user.id,
    }));
};

export const userData = () => {
    const stringifiedUser = localStorage.getItem("user") || '""';
    return JSON.parse(stringifiedUser || {});
};

export const Protector = ({Component}) => {
    const navigate = useNavigate();

    const { jwt } = userData()

    useEffect(() => {
        if (!jwt){
            navigate("/login")
        }
    }, [navigate, jwt])

    return Component;
}