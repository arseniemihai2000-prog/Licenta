import axios from "axios";
import React, { useEffect, useState } from "react";
import useFetch from "../../hooks/useFetch";
import Star from "../../components/stea/stea";
import Select from "react-select";
import { toast } from "react-toastify";
import { makeRequest } from "../../makeRequest";
import "./profil.scss"



const Profil = () => {

  const profesie = { profesies: [] };

  const [user, setUser] = useState(null);
  const [nouUserProfesie, setNouUserProfesie] = useState(profesie);
  const [editMode, setEditMode] = useState(false); // Track edit mode

  const token = localStorage.getItem('user');
  const parsedToken = token ? JSON.parse(token) : null;
  const jwt = parsedToken?.jwt;
  const contLogat = parsedToken?.userID;

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (token) {
          const result = await axios(
            `http://localhost:1337/api/users/me?populate=profesies`,
            {
              headers: {
                Authorization: `bearer ${jwt}`,
              },
            }
          );
          setUser(result.data);
          // Set selected professions with label and value properties
          setNouUserProfesie((currentUser) => ({
            ...currentUser,
            profesies: result.data.profesies.map((profesie) => ({
              label: profesie.nume,
              value: profesie.id,
            })),
          }));
        }
      } catch (error) {
        // Handle error
      }
    };
    fetchData();
  }, []);

  //console.log(user);

  let ratings;
  let average;
  let reviews;

  const { data, loading, error } = useFetch(`/ratings?populate=user&filters[user][id][$eq]=${contLogat}`);

  if (data) {
    ratings = data.map(item => item.attributes.rating);
    const sum = ratings.reduce((acc, curr) => acc + curr, 0);
    average = sum / ratings.length;
    reviews = ratings.length;
  }



  const handleProfesiesChange = (selectedOptions) => {
    // Update selected professions with label and value properties
    setNouUserProfesie((currentUser) => ({
      ...currentUser,
      profesies: selectedOptions,
    }));
  };


  const modificareProfesie = async () => {
    try {
      const payload = {
        profesies: nouUserProfesie.profesies.map((profesie) => profesie.value), // Extract the profession IDs from selected professions
      };
      await axios.put(`http://localhost:1337/api/users/${contLogat}`, payload, {
        headers: {
          Authorization: `bearer ${jwt}`,
        },
      });

      toast.success("Profesiile au fost actualizate.");
    } catch (error) {
      toast.error("Eroare la actualizarea profesiilor.");
    }
  };


  const [profesies, setProfesies] = useState(null);
  //console.log(user);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await makeRequest.get(`/profesies?populate=users`);
        if (res) {
          setProfesies(res.data.data);
        }
      } catch (error) {
        toast.error("Eroare", {
          hideProgressBar: true,
        });
      }
    };
    fetchData();
  }, []);



  //console.log(profesies);

  const selectedOptions = nouUserProfesie.profesies.map((profesie) => ({
    label: profesie.nume,
    value: profesie.id,
  }))

  //const [restulProfesiilor, setRestulProfesiilor] = useState(null);

  const filterUserProfesies = (allProfesies, userProfesies) => {
    if (!userProfesies) {
      return allProfesies;
    }

    if (!allProfesies) {
      return [];
    }

    const userProfesieIds = userProfesies.map((profesie) => profesie.id);
    return allProfesies.filter((profesie) => !userProfesieIds.includes(profesie.id));
  };

  const toggleEditMode = () => {
    setEditMode((prevMode) => !prevMode); // Toggle edit mode
  };


  const restulProfesiilor = filterUserProfesies(profesies, user?.profesies);


  return (

    <div className="profil text-center mt-5">
      <div>
        Username: {user?.username}
      </div>
      <div>
        Email: {user?.email}
      </div>
      <div>
        Numar telefon: {user?.NrTelefon}
      </div>
      Rating:
      <div className="d-flex justify-content-center"> {/* Adaugă clasele CSS d-flex și justify-content-center */}
        <Star average={average} reviews={reviews} />
      </div>
      {user?.Rol === "Angajat" && (
        <div>
          <div>
            Profesii:
          </div>
          <div>
            {user?.profesies && user.profesies.map((profesie) => (
              <span key={profesie.id}>{profesie.nume}, </span>
            ))}
          </div>

          
          {editMode ? (
            <div>
              <button
                variant="danger"
                onClick={() => {
                  modificareProfesie();
                }}
                className="finalizarebtn"
              >
                Salvare
              </button>
            </div>
          ) : null}
          <div>
            <button
              variant="danger"
              onClick={toggleEditMode}
              className="finalizarebtn"
            >
              {editMode ? "Anuleaza" : "Editeaza"}
            </button>
            {editMode ? (
              <div className="d-flex justify-content-center"> {/* Adaugă clasele CSS d-flex și justify-content-center */}
                <Select
                  options={restulProfesiilor?.map((item) => ({
                    label: item.attributes?.nume,
                    value: item.id,
                  }))}
                  isMulti
                  closeMenuOnSelect={false}
                  value={nouUserProfesie.profesies}
                  labelKey="label"
                  onChange={handleProfesiesChange}
                />
              </div>
          ) : null}
          </div>
        </div>
      )}

    </div>

  )

}

export default Profil;