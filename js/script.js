document.addEventListener("DOMContentLoaded", function(){
    const formulario = document.getElementById('formulario');
    const localconsultado = document.getElementById('lugar');


    formulario.addEventListener('submit', function(e){
        e.preventDefault();

        console.log("submeteu");

        const termo = localconsultado.value.trim();

        if(termo === ''){
            alert("Digite um local válido.");
            return;
        }

        console.log(termo)
    });
});