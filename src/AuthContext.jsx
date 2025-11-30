import { useState, useEffect, createContext } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [loading, setLoading] = useState(true);

    const [loggedIn, setLoggedIn] = useState(false);
    const [userDetails, setUserDetails] = useState({
        username: "",
        firstname: "",
        lastname: "",
        isAuthor: false
    });
    const [isVerified, setIsVerified] = useState(false);

    const [token, setToken] = useState(localStorage.getItem("token"));

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
            fetch("https://blog-api-laph.onrender.com/users/me", {
                headers: { "Authorization": `Bearer ${storedToken}` }
            })
            .then(response => {
                if (response.status === 401) {
                    localStorage.removeItem("token");
                    setUserDetails({
                        username: "",
                        firstname: "",
                        lastname: "",
                        isAuthor: false
                    })
                    setLoading(false);
                    return;
                }
                return response.json();
            })
            .then(data => {
                setLoggedIn(true);
                if (data.isAuthor) setIsVerified(true);
                setUserDetails({
                    username: data.username,
                    firstname: data.firstname,
                    lastname: data.lastname,
                    isAuthor: data.isAuthor
                });
            })
            .catch(error => console.error("Error getting user:", error))
            .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = (userDetails, token) => {
        localStorage.setItem("token", token);
        setLoggedIn(true);
        if (userDetails.isAuthor) {
            setIsVerified(true);
        }
        setUserDetails({
            username: userDetails.username,
            firstname: userDetails.firstname,
            lastname: userDetails.lastname,
            isAuthor: userDetails.isAuthor
        });
    }

    const logout = () => {
        localStorage.removeItem("token");
        setLoggedIn(false);
        setUserDetails({
            username: "",
            firstname: "",
            lastname: "",
            isAuthor: false
        });
    }

    const verify = () => {
        console.log("run verify");
        setIsVerified(true);
        setUserDetails(prev => ({
            ...prev,
            isAuthor: true
        }));
    }

    return (
        <AuthContext.Provider
        value={{
            loading,
            loggedIn,
            userDetails,
            isVerified,
            token,
            login,
            logout,
            verify
        }}
        >
        {children}
        </AuthContext.Provider>
    );
};