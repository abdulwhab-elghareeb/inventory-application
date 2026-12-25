const superSecretPasswordPlzDoNotLook = "1234";
const destructiveElements = [...document.querySelectorAll(".update, .delete")];

destructiveElements.forEach((elem) =>
  elem.addEventListener("click", (e) => {
    const password = prompt("Enter the super secret password (not 1234)");
    if (password === superSecretPasswordPlzDoNotLook) return;
    e.preventDefault();
    if (password === null) return;
    alert("Incorrect");
  }),
);
