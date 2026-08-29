const form = document.getElementById("form");

const resultCard = document.getElementById("resultCard");

const resultIcon = document.getElementById("resultIcon");

const resultTitle = document.getElementById("resultTitle");

const resultMessage = document.getElementById("resultMessage");

const probability = document.getElementById("probability");

const meterFill = document.getElementById("meterFill");

const predictionValue =
    document.getElementById("predictionValue");

const riskValue =
    document.getElementById("riskValue");

const predictBtn =
    document.getElementById("predictBtn");

const btnText =
    document.getElementById("btnText");

const resetBtn =
    document.getElementById("resetBtn");


// ==========================================
// FORM SUBMIT
// ==========================================

form.addEventListener("submit", async function (event) {

    event.preventDefault();


    // ======================================
    // Get input values
    // ======================================

    const age =
        Number(document.getElementById("age").value);

    const chol =
        Number(document.getElementById("chol").value);


    // ======================================
    // Automatically calculate age_group
    //
    // 0 = Young       (<40)
    // 1 = Middle age  (40-59)
    // 2 = Older       (60+)
    // ======================================

    let age_group;


    if (age < 40) {

        age_group = 0;

    } else if (age < 60) {

        age_group = 1;

    } else {

        age_group = 2;

    }


    // ======================================
    // Automatically calculate chol_level
    //
    // 0 = Normal       (<200)
    // 1 = Borderline   (200-239)
    // 2 = High         (240+)
    // ======================================

    let chol_level;


    if (chol < 200) {

        chol_level = 0;

    } else if (chol < 240) {

        chol_level = 1;

    } else {

        chol_level = 2;

    }


    // ======================================
    // Create data object
    // ======================================

    const data = {

        age: age,

        sex: Number(
            document.getElementById("sex").value
        ),

        cp: Number(
            document.getElementById("cp").value
        ),

        trestbps: Number(
            document.getElementById("trestbps").value
        ),

        chol: chol,

        fbs: Number(
            document.getElementById("fbs").value
        ),

        thalach: Number(
            document.getElementById("thalach").value
        ),

        exang: Number(
            document.getElementById("exang").value
        ),

        oldpeak: Number(
            document.getElementById("oldpeak").value
        ),

        slope: Number(
            document.getElementById("slope").value
        ),

        ca: Number(
            document.getElementById("ca").value
        ),

        thal: Number(
            document.getElementById("thal").value
        ),

        age_group: age_group,

        chol_level: chol_level

    };


    console.log(
        "Data being sent to Flask:",
        data
    );


    // ======================================
    // Loading state
    // ======================================

    predictBtn.disabled = true;

    btnText.innerText =
        "Analyzing Health Data...";


    resultCard.classList.add("hidden");


    try {

        // ==================================
        // Send data to Flask
        // ==================================

        const response = await fetch(
            "/predict",
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify(data)
            }
        );


        const responseData =
            await response.json();


        console.log(
            "Response from Flask:",
            responseData
        );


        // ==================================
        // Handle backend error
        // ==================================

        if (!response.ok) {

            throw new Error(
                responseData.error ||
                "Prediction failed."
            );

        }


        // ==================================
        // Show result
        // ==================================

        resultCard.classList.remove("hidden");


        const prediction =
            responseData.prediction;


        const risk =
            responseData.risk;


        const result =
            responseData.result;


        // ==================================
        // High risk
        // ==================================

        if (prediction === 1) {

            resultIcon.innerText = "⚠";

            resultIcon.style.background =
                "#fff0f1";

            resultIcon.style.color =
                "#e63946";

            resultTitle.innerText =
                "Heart Disease Detected";

            resultTitle.style.color =
                "#e63946";

            resultMessage.innerText =
                "The model indicates a higher cardiovascular risk based on the information provided.";

            riskValue.innerText =
                "High Risk";

            riskValue.style.color =
                "#e63946";

        }


        // ==================================
        // Low risk
        // ==================================

        else {

            resultIcon.innerText = "✓";

            resultIcon.style.background =
                "#eaf8ef";

            resultIcon.style.color =
                "#16a34a";

            resultTitle.innerText =
                "No Heart Disease Detected";

            resultTitle.style.color =
                "#16a34a";

            resultMessage.innerText =
                "The model indicates a lower cardiovascular risk based on the information provided.";

            riskValue.innerText =
                "Low Risk";

            riskValue.style.color =
                "#16a34a";

        }


        // ==================================
        // Prediction value
        // ==================================

        predictionValue.innerText =
            prediction === 1
                ? "Positive"
                : "Negative";


        // ==================================
        // Probability
        // ==================================

        if (
            responseData.probability !== null &&
            responseData.probability !== undefined
        ) {

            const probabilityValue =
                Number(
                    responseData.probability
                );


            probability.innerText =
                probabilityValue.toFixed(2) +
                "%";


            // Limit meter between 0 and 100

            const meterValue =
                Math.max(
                    0,
                    Math.min(
                        100,
                        probabilityValue
                    )
                );


            setTimeout(function () {

                meterFill.style.width =
                    meterValue + "%";

            }, 100);

        }

        else {

            probability.innerText =
                "Not available";

            meterFill.style.width =
                "0%";

        }


        // ==================================
        // Scroll to result
        // ==================================

        setTimeout(function () {

            resultCard.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        }, 150);

    }


    catch (error) {

        console.error(
            "Prediction error:",
            error
        );


        resultCard.classList.remove(
            "hidden"
        );


        resultIcon.innerText = "✕";

        resultIcon.style.background =
            "#fff0f1";

        resultIcon.style.color =
            "#e63946";


        resultTitle.innerText =
            "Prediction Failed";

        resultTitle.style.color =
            "#e63946";


        resultMessage.innerText =
            error.message ||
            "Unable to connect to the Flask backend.";


        predictionValue.innerText =
            "--";

        riskValue.innerText =
            "Error";

        probability.innerText =
            "--";

        meterFill.style.width =
            "0%";

    }


    finally {

        predictBtn.disabled = false;

        btnText.innerText =
            "Analyze Heart Health";

    }

});


// ==========================================
// RESET FORM
// ==========================================

resetBtn.addEventListener(
    "click",
    function () {

        form.reset();


        resultCard.classList.add(
            "hidden"
        );


        meterFill.style.width =
            "0%";


        window.scrollTo({

            top:
                document.getElementById(
                    "assessment"
                ).offsetTop - 80,

            behavior: "smooth"

        });

    }
);