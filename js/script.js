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

        console.log(termo);

        const parametrosUrl = new URLSearchParams({
            name: termo,
            count: 15,
            language: 'pt',
            format: 'json'
        });

        console.log(parametrosUrl.toString());

        const requisicao = fetch(`https://geocoding-api.open-meteo.com/v1/search?${parametrosUrl}`);
    
        console.log(requisicao);
    });
});