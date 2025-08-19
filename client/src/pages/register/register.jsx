import React, { useState } from "react";
import { toast } from "react-toastify";
import { makeRequest } from "../../makeRequest";
import "./register.scss";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import useFetch from "../../hooks/useFetch";

const registerUser = {
  email: "",
  password: "",
  username: "",
  NrTelefon: "",
  Rol: "",
  profesies: [],
};

const Register = () => {
  const [register, setRegister] = useState(registerUser);
  const navigate = useNavigate();

  const signUp = async () => {
    try {
      if (
        register.email &&
        register.username &&
        register.password &&
        register.NrTelefon &&
        register.Rol
      ) {
        const res = await makeRequest.post("/auth/local/register", register);
        if (res) {
          setRegister(registerUser);
          navigate("/login");
          toast.success("Contul a fost creat", {
            hideProgressBar: true,
          });
        }
      } else {
        toast.error("Toate campurile trebuie completate", {
          hideProgressBar: true,
        });
      }
    } catch (error) {
      toast.error("Email sau parola nu respecta formatul", {
        hideProgressBar: true,
      });
    }
  };

  const handleUserChange = ({ target }) => {
    const { name, value } = target;

    if (name === "NrTelefon" && isNaN(value) && value > 0) {
      return; // Don't update the state if the value is not a number
    }
    // Verificăm dacă câmpul modificat este "Rol" și valoarea este "Proprietar"
    if (name === "Rol" && value === "Proprietar") {
      // Golește vectorul register.profesies
      setRegister((currentUser) => ({
        ...currentUser,
        [name]: value,
        profesies: [],
      }));
    } else {
      // Păstrează comportamentul actual pentru celelalte câmpuri
      setRegister((currentUser) => ({
        ...currentUser,
        [name]: value,
      }));
    }
  };

  const handleLogin = () => {
    navigate("/login");
  };

  const { data, loading, error } = useFetch(`/profesies`);

  const handleProfesiesChange = (selectedOptions) => {
    const selectedProfesies = selectedOptions.map((option) => option.value);
    setRegister((currentUser) => ({
      ...currentUser,
      profesies: selectedProfesies,
    }));
  };

  const handleKeyPress = (event) => {
    const { key } = event;
    if (isNaN(key)) {
      event.preventDefault();
    }
  };

  return (
    <div className="Register">
      <div className="container d-flex align-items-center justify-content-center">
        <div className="row justify-content-center">
          <div className="col-md-15">
            <div className="card">
              <div className="card-body">
                <h1 className="card-title text-center">Register</h1>
                <form>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <input
                        type="text"
                        name="email"
                        value={register.email}
                        onChange={handleUserChange}
                        className="form-control form-control-sm"
                        placeholder="Email"
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <input
                        type="text"
                        name="username"
                        value={register.username}
                        onChange={handleUserChange}
                        className="form-control form-control-sm"
                        placeholder="Username"
                      />
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <input
                        type="password"
                        name="password"
                        value={register.password}
                        onChange={handleUserChange}
                        className="form-control form-control-sm"
                        placeholder="Password"
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <input
                        type="text"
                        name="NrTelefon"
                        value={register.NrTelefon}
                        onChange={handleUserChange}
                        onKeyPress={handleKeyPress}
                        className="form-control form-control-sm"
                        placeholder="Numar Telefon"
                      />
                    </div>
                  </div>
                  <div className="Rol d-flex justify-content-center col-md-13">
                    <div className="form-check form-check-inline">
                      <input
                        type="checkbox"
                        id="proprietar"
                        name="Rol"
                        value="Proprietar"
                        checked={register.Rol === "Proprietar"}
                        onChange={handleUserChange}
                        className="form-check-input"
                      />
                      <label htmlFor="proprietar" className="form-check-label">
                        Proprietar
                      </label>
                    </div>
                    <div className="form-check form-check-inline">
                      <input
                        type="checkbox"
                        id="angajat"
                        name="Rol"
                        value="Angajat"
                        checked={register.Rol === "Angajat"}
                        onChange={handleUserChange}
                        className="form-check-input"
                      />
                      <label htmlFor="angajat" className="form-check-label">
                        Angajat
                      </label>
                    </div>
                  </div>

                  {register.Rol === "Angajat" && (
                    <div>
                      <h6>Selecteaza profesii</h6>
                      <Select
                        options={data?.map((item) => ({
                          label: item.attributes?.nume,
                          value: item.id,
                        }))}
                        isMulti
                        closeMenuOnSelect={false}
                        labelKey="label"
                        onChange={handleProfesiesChange}
                        placeholder="Profesii"
                      />
                    </div>
                  )}
                  <div className="mt-4">
                    {/* Adaugă clasa CSS mt-2 */}
                    <div className="d-flex justify-content-center align-items-center col-md-11">
                      <div className="col-md-6">
                        {/* Adaugă clasa CSS col-md-6 */}
                        <button
                          className="btn btn-primary"
                          type="button"
                          onClick={signUp}
                          style={{ width: "100px" }}
                        >
                          Register
                        </button>
                      </div>
                      <div className="col-md-6">
                        {/* Adaugă clasa CSS col-md-6 */}
                        <button
                          className="btn btn-secondary"
                          type="button"
                          onClick={handleLogin}
                          style={{ width: "100px" }}
                        >
                          Inapoi
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
