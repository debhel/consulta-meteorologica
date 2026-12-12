document.addEventListener("DOMContentLoaded", function(){
    const formulario = document.getElementById('formulario');
    const localconsultado = document.getElementById('lugar');
    const resultado = document.getElementById('resultado');
    let itemLatitude, itemLongitude;


    formulario.addEventListener('submit', function(e){
        e.preventDefault();

       // console.log("submeteu");

        const termo = localconsultado.value.trim();

        if(termo === ''){
            alert("Digite um local válido.");
            return;
        }

       // console.log(termo);

        const parametrosUrl = new URLSearchParams({
            name: termo,
            count: 15,
            language: 'pt',
            format: 'json'
        });

       // console.log(parametrosUrl.toString());

        fetch(`https://geocoding-api.open-meteo.com/v1/search?${parametrosUrl}`)
            .then(function(retorno){
                if(!retorno.ok){
                    throw new Error(`Erro HTTP: ${retorno.status}`);
                }

                return retorno.json();
            })
            .then(function(dados){
                const locais = dados.results || [];
                
                while(resultado.firstChild){
                    resultado.removeChild(resultado.firstChild);
                }

                locais.forEach(function(local){
                    const itemLi = document.createElement('li');

                    itemLi.textContent = local.name + " - " + (local.admin1 || "") + " - " + local.country;
                    resultado.appendChild(itemLi);
                    
                    itemLi.addEventListener('click', function(e){
                        itemLatitude = local.latitude;
                        itemLongitude = local.longitude;

                        console.log(itemLatitude);
                        console.log(itemLongitude);
                    });
                });
        });

    
    });
});