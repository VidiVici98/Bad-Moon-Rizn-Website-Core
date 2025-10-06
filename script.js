const shirtImage = document.getElementById("shirtImage");
const colorButtons = document.querySelectorAll(".color-btn");

const colorFilters = {
  white: "none",
  black: "brightness(0) invert(1)",
  blue: "hue-rotate(210deg) saturate(2)",
  red: "hue-rotate(-30deg) saturate(2)",
  green: "hue-rotate(90deg) saturate(2)"
};

colorButtons.forEach(button => {
  button.addEventListener("click", () => {
    const color = button.dataset.color;
    shirtImage.classList.add("color-change");
    shirtImage.style.filter = colorFilters[color];

    // remove the subtle pop after animation finishes
    setTimeout(() => {
      shirtImage.classList.remove("color-change");
    }, 400);
  });
});
