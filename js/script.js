document.addEventListener("DOMContentLoaded", function(){
    const formulario = document.getElementById('formulario');
    const localconsultado = document.getElementById('lugar');
    const resultado = document.getElementById('resultado');
    const climaAtual = document.getElementById('climaAtual');
    const containerPrevisao = document.getElementById('previsao');
    const listaPrevisao = document.getElementById('listaPrevisao');

    const temperatura = document.getElementById('temperatura');
    const condicao = document.getElementById('condicao');
    const sensacao = document.getElementById('sensacao');
    const umidade = document.getElementById('umidade');
    const vento = document.getElementById('vento');

    let itemLatitude, itemLongitude;


    formulario.addEventListener('submit', function(e){
        e.preventDefault();

        const termo = localconsultado.value.trim();

        if(termo === ''){
            alert("Digite um local válido.");
            return;
        }

        const parametrosLocal = new URLSearchParams({
            name: termo,
            count: 15,
            language: 'pt',
            format: 'json'
        });

        fetch(`https://geocoding-api.open-meteo.com/v1/search?${parametrosLocal}`)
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

                        const parametrosClima = new URLSearchParams({
                            latitude: itemLatitude,
                            longitude: itemLongitude,
                            current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
                            daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
                            timezone: 'auto',
                            forecast_days: 7
                        });

                        fetch(`https://api.open-meteo.com/v1/forecast?${parametrosClima}`)
                            .then(function(retorno){
                                if(!retorno.ok){
                                    throw new Error(`Erro HTTP: ${retorno.status}`);
                                }

                                return retorno.json();
                            })

                            .then(function(dados){
                                
                            })

                            .catch(function(erro){
                                console.log("Erro ao consultar o clima:", erro);
                            });
                    });
                });
        });

    
    });
});