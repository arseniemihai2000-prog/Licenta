import React from "react";
import { FaStar, FaStarHalfAlt } from "react-icons/fa"
import { AiOutlineStar } from "react-icons/ai"
//import styled from "styled-components"


const Star = ({average, reviews}) => {
    const reatingStar = Array.from({length:5}, (elem, index) => {

        let number = index + 0.5;

        return (
            <span key={index}>
            {average >= index + 1 ? (<FaStar className="icon"/>) 
            : average >= number ? (<FaStarHalfAlt className="icon"/>) 
            : (<AiOutlineStar className="icon"/>)}
        </span>
        )
    });


    return (
        
        <div className="wrapper">
            <div className="icon-style">
                {reatingStar}
                <p>{reviews} reviews</p>
            </div>
        </div>

    )

}

export default Star;