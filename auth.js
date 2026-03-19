function login() {
  const usuario = document.getElementById("usuario").value;
  const senha = document.getElementById("senha").value;

  if (usuario === "victoria" && senha === "1234") {
    localStorage.setItem("auth", "true");
    alert("Login realizado!");
    window.location.href = "dashboard.html";
  } else {
    alert("Usuário ou senha inválidos");
  }
}