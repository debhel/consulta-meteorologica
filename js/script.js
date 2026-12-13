document.addEventListener("DOMContentLoaded", function(){
    const formulario = document.getElementById('formulario');
    const localconsultado = document.getElementById('lugar');
    const resultado = document.getElementById('resultado');
    const climaAtual = document.getElementById('climaAtual');
    const containerPrevisao = document.getElementById('previsao');
    const listaPrevisao = document.getElementById('listaPrevisao');
    const listaLocais = document.querySelector('.listaLocais');
    
    const nomeCidade = document.getElementById('nomeCidade');
    const estadoPais = document.getElementById('estadoPais'); 

    const temperatura = document.getElementById('temperatura');
    const maxMin = document.getElementById('maxMinSensacao');
    const condicao = document.getElementById('condicao');
    const umidade = document.getElementById('umidade');
    const vento = document.getElementById('vento');
    const chuva = document.getElementById('chuva');

    let itemLatitude, itemLongitude;

    function mostrarCondicaoClima(codigo){
        switch(codigo){
        case 0:
            return "Céu limpo";
        case 1:
            return "Predominantemente limpo";
        case 2:
            return "Parcialmente nublado";
        case 3:
            return "Nublado";
        case 45:
        case 48:
            return "Neblina";
        case 51:
        case 53:
        case 55:
            return "Chuvisco";
        case 61:
        case 63:
        case 65:
            return "Chuva";
        case 71:
        case 73:
        case 75:
            return "Neve";
        case 80:
        case 81:
        case 82:
            return "Pancadas de chuva";
        case 95:
        case 96:
        case 99:
            return "Tempestade";
        default:
            return "Condição não identificada";
        }
    }
    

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

                        listaLocais.hidden = true;

                        nomeCidade.textContent = local.name;
                        estadoPais.textContent = (local.admin1 ? local.admin1 + ", " : "") + local.country;

                        const parametrosClima = new URLSearchParams({
                            latitude: itemLatitude,
                            longitude: itemLongitude,
                            current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
                            daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
                            timezone: 'auto',
                            forecast_days: 5
                        });

                        fetch(`https://api.open-meteo.com/v1/forecast?${parametrosClima}`)
                            .then(function(retorno){
                                if(!retorno.ok){
                                    throw new Error(`Erro HTTP: ${retorno.status}`);
                                }

                                return retorno.json();
                            })

                            .then(function(dados){
                                const infoClimaAtual = dados.current;
                                const infoUnidadeMedida = dados.current_units;
                                const infoMaxMin = dados.daily;
                                const unMedidaMaxMin = dados.daily_units; 

                                temperatura.textContent = `${infoClimaAtual.temperature_2m}${infoUnidadeMedida.temperature_2m}`;
                                condicao.textContent = mostrarCondicaoClima(infoClimaAtual.weather_code);
                                maxMin.textContent = `Máx. ${infoMaxMin.temperature_2m_max[0]} ${unMedidaMaxMin.temperature_2m_max} / ` +
                                    `Mín. ${infoMaxMin.temperature_2m_min[0]} ${unMedidaMaxMin.temperature_2m_min} - ` +
                                    `Sensação térmica: ${infoClimaAtual.apparent_temperature} ${infoUnidadeMedida.apparent_temperature}`;
                                umidade.textContent = `${infoClimaAtual.relative_humidity_2m}${infoUnidadeMedida.relative_humidity_2m} - Umidade`;
                                vento.textContent = `${infoClimaAtual.wind_speed_10m} ${infoUnidadeMedida.wind_speed_10m} - Vento`;
                                chuva.textContent = `${infoMaxMin.precipitation_probability_max[0]}${unMedidaMaxMin.precipitation_probability_max} - Chuva`;

                                climaAtual.hidden = false;
                            })

                            .catch(function(erro){
                                console.log("Erro ao consultar o clima:", erro);
                            });
                    });
                });
        });

    
    });
});