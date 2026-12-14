document.addEventListener("DOMContentLoaded", function(){
    const formulario = document.getElementById('formulario');
    const localconsultado = document.getElementById('lugar');
    const resultado = document.getElementById('resultado');
    const mensagem = document.getElementById('mensagem');
    const climaAtual = document.getElementById('climaAtual');
    const containerPrevisao = document.getElementById('previsao');
    const listaPrevisao = document.getElementById('listaPrevisao');
    const listaLocais = document.querySelector('.listaLocais');
    const botaoFav = document.getElementById('fav');
    const listaFav = document.getElementById('listaFav');
    const mensagemFav = document.getElementById('mensagemFav');
    const inicioPg = document.getElementById('inicio');
    const favPg = document.querySelector('.containerFav')
    const favCabecalho = document.getElementById('favoritos');
    const botaoInicio = document.getElementById('botaoInicio');

    const nomeCidade = document.getElementById('nomeCidade');
    const estadoPais = document.getElementById('estadoPais'); 

    const temperatura = document.getElementById('temperatura');
    const maxMin = document.getElementById('maxMinSensacao');
    const condicao = document.getElementById('condicao');
    const umidade = document.getElementById('umidade');
    const vento = document.getElementById('vento');
    const chuva = document.getElementById('chuva');

    let itemLatitude, itemLongitude;
    let vetorFav = [];

    vetorFav = JSON.parse(localStorage.getItem("favoritos")) || [];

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
            return "Nevoeiro";
        case 48:
            return "Neblina";
        case 51:
            return "Garoa leve";
        case 53:
            return "Garoa Moderada";
        case 55:
            return "Chuvisco";
        case 61:
            return "Chuva fraca";
        case 63:
            return "Chuva moderada";
        case 65:
            return "Chuva forte";
        case 66:
            return "Chuva congelante leve";
        case 67:
            return "Chuva congelante forte";
        case 71:
            return "Neve fraca";
        case 73:
            return "Neve moderada";
        case 75:
            return "Neve forte";
        case 77:
            return "Grãos de neve";
        case 80:
            return "Pancadas de chuva fracas";
        case 81:
            return "Pancadas de chuva moderada";
        case 82:
            return "Pancadas de chuva violentas";
        case 85:
            return "Pancadas de neve fracas";
        case 86:
            return "Pancadas de neve fortes";
        case 95:
            return "Tempestade";
        case 96:
            return "Tempestade com granizo leve";
        case 99:
            return "Tempestade com granizo forte";
        }
    }

    function salvarFav(){
         localStorage.setItem("favoritos", JSON.stringify(vetorFav));
    }

    function exibirFav(){
        while(listaFav.firstChild){
            listaFav.removeChild(listaFav.firstChild);
        }

        mensagemFav.hidden = vetorFav.length > 0;

        vetorFav.forEach(function(favorito, indice){
            const itemFav = document.createElement('li');
            const botaoRemover = document.createElement('button');

            itemFav.textContent = favorito.nome + " - " + favorito.pais;

            botaoRemover.textContent = "Remover";

            botaoRemover.addEventListener('click', function(){
                vetorFav.splice(indice, 1);

                salvarFav();
                exibirFav();
            });

            itemFav.appendChild(botaoRemover);
            listaFav.appendChild(itemFav);

        });
    }

    exibirFav();

    botaoInicio.addEventListener('click', function(){
        console.log("click inicio");
        
        inicioPg.hidden = false;
        listaLocais.hidden = false;
        climaAtual.hidden = true;
        containerPrevisao.hidden = true;
        favPg.hidden = true;

        localconsultado.value = "";

        while(resultado.firstChild){
            resultado.removeChild(resultado.firstChild);
        }
    });

    favCabecalho.addEventListener('click', function(){
        console.log("click favoritos")

        inicioPg.hidden = true;
        listaLocais.hidden = true;
        climaAtual.hidden = true;
        containerPrevisao.hidden = true;
        favPg.hidden = false;

        exibirFav();
    });
    
    botaoFav.addEventListener('click', function(){
        const objetoFav = {
            nome: nomeCidade.textContent,
            pais: estadoPais.textContent,
            latitude: itemLatitude,
            longitude: itemLongitude
        };

        const salvo = vetorFav.some(function(item){
            return item.latitude === objetoFav.latitude && item.longitude === objetoFav.longitude;
        });

        if(salvo){
            alert("Esse local já está nos favoritos.");
            
            return;
        }

        vetorFav.push(objetoFav);

        salvarFav();
        exibirFav();
    });

    formulario.addEventListener('submit', function(e){
        e.preventDefault();
        listaLocais.hidden = false;
        climaAtual.hidden = true;
        containerPrevisao.hidden = true;

        mensagem.textContent = "";

        while(resultado.firstChild){
            resultado.removeChild(resultado.firstChild);
        }

        const termo = localconsultado.value.trim();

        if(termo === ''){
            mensagem.textContent = "Digite um local válido."
            return;
        }

        mensagem.textContent = "Pesquisando localidades..."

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

                if(dados.error){
                    throw new Error(dados.reason || "Erro ao localizar o local.");
                }

                const locais = dados.results || [];

                if(locais.length === 0){
                    mensagem.textContent = "Nenhuma localidade encontrada.";
                    return;
                }

                mensagem.textContent = "Selecione o local desejado:";
                localconsultado.value = "";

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

                        mensagem.textContent = "Carregando as informações meteorológicas...";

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
                                if(dados.error){
                                    throw new Error(dados.reason || "Erro ao consultar a previsão climática.");
                                }

                                if(!dados.current || !dados.daily || !Array.isArray(dados.daily.time)){
                                    throw new Error("Retorno inválido pela API.");
                                }

                                console.log("retorno api", dados);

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

                                while(listaPrevisao.firstChild){
                                    listaPrevisao.removeChild(listaPrevisao.firstChild);
                                }

                                infoMaxMin.time.forEach(function(data, posicao){ 
                                    const itemPrevisao = document.createElement('li');
                                    const dataPrevisao = new Date(data + "T12:00:00");
                                    const diaSemana = dataPrevisao.toLocaleDateString('pt-BR', {weekday: 'long'});

                                    itemPrevisao.textContent = diaSemana + " - " + mostrarCondicaoClima(infoMaxMin.weather_code[posicao]) + " - " +
                                        "Máx. " + infoMaxMin.temperature_2m_max[posicao] + "°C - " +
                                        "Mín. " + infoMaxMin.temperature_2m_min[posicao] + "°C - " +
                                        "Chuva: " + infoMaxMin.precipitation_probability_max[posicao] + "%";

                                    listaPrevisao.appendChild(itemPrevisao);
                                });

                                containerPrevisao.hidden = false;
                                climaAtual.hidden = false;
                                
                                mensagem.textContent = ""
                            })

                            .catch(function(erro){
                                console.log("Erro ao consultar o clima:", erro);
                                mensagem.textContent = "Não foi possível consultar a previsão. Tente novamente.";
                            });
                    });
                });
            })
        
            .catch(function(erro){
                console.log("Erro ao localizar a cidade:", erro);
                mensagem.textContent = "Não foi possível localizar a cidade. Verifique sua conexão e tente novamente.";
            });
    });
});
