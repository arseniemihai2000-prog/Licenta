import React, { useState } from "react";
import "./login.scss"
import { makeRequest } from "../../makeRequest";
import { toast } from "react-toastify"
import { Link, useNavigate } from "react-router-dom"
import { storeUser } from "../../local";


const initialUser = { password: "", identifier: "" };

const Login = () => {

    const [user, setUser] = useState(initialUser);
    const navigate = useNavigate();

    const handleChange = ({ target }) => {
        const { name, value } = target
        setUser((currentUser) => ({
            ...currentUser,
            [name]: value,
        }));
    };
    const handleLogin = async () => {
        try {
            if (user.identifier && user.password) {
                const { data } = await makeRequest.post("/auth/local", user);
                if (data.jwt) {
                    storeUser(data);
                    toast.success("Conectare reusita", {
                        hideProgressBar: true,
                    });
                    setUser(initialUser);
                    navigate("/");
                    window.location.reload();
                }
            } else {
              toast.error("Emailul si parola trebuie completate", {
                hideProgressBar: true,
            });
            }
        } catch (error) {
            toast.error("Email sau parola incorecte", {
                hideProgressBar: true,
            });
        }
    };

    const handleRegister = () => {
        navigate("/register");
    };

    return (

        <div className="login">
        <div className="container d-flex align-items-center justify-content-center">
          <div className="row justify-content-center">
            <div className="col-md-15">
              <div className="card">
                <div className="card-body">
                  <h1 className="card-title text-center">Login</h1>
                  <form>
                    <div className="mb-3 text-center">
                      <input
                        type="text"
                        name="identifier"
                        value={user.identifier}
                        onChange={handleChange}
                        className="form-control form-control-sm"
                        placeholder="Identifier"
                        style={{ width: "350px" }}
                      />
                    </div>
                    <div className="mb-3 text-center">
                      <input
                        type="password"
                        name="password"
                        value={user.password}
                        onChange={handleChange}
                        className="form-control form-control-sm"
                        placeholder="Password"
                        style={{ width: "350px" }}
                      />
                    </div>
                    <div className="d-flex justify-content-start"> {/* Modificare aici */}
                      <button
                        className="btn btn-primary"
                        type="button"
                        onClick={handleLogin}
                        style={{ width: "100px" }}
                      >
                        Login
                      </button>
                      <button
                        className="btn btn-secondary"
                        type="button"
                        onClick={handleRegister}
                        style={{ width: "100px" }}
                      >
                        Register
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
    )
}

export default Login