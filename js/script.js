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

    try {
        vetorFav = JSON.parse(localStorage.getItem("favoritos")) || [];

        if(!Array.isArray(vetorFav)){
            vetorFav = [];
        }
    } catch(erro) {
        console.log("Erro ao carregar favoritos:", erro);
        vetorFav = [];
    }

    function salvarFav(){
         localStorage.setItem("favoritos", JSON.stringify(vetorFav));
    }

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

    function consultarClima(latitude, longitude, nome, localizacao){
        itemLatitude = latitude;
        itemLongitude = longitude;
    
        inicioPg.hidden = true;
        favPg.hidden = true;
        listaLocais.hidden = true;
        climaAtual.hidden = true;
        containerPrevisao.hidden = true;

        nomeCidade.textContent = nome;
        estadoPais.textContent = localizacao;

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

                if(!dados.current || !dados.current_units || !dados.daily || !dados.daily_units || 
                    !Array.isArray(dados.daily.time) || !Array.isArray(dados.daily.weather_code) || !Array.isArray(dados.daily.temperature_2m_max) || 
                    !Array.isArray(dados.daily.temperature_2m_min) || !Array.isArray(dados.daily.precipitation_probability_max) ||
                    dados.daily.time.length === 0){
               
                        throw new Error("Retorno inválido pela API.");
                }

                if(dados.daily.time.length !== dados.daily.weather_code.length ||
                    dados.daily.time.length !== dados.daily.temperature_2m_max.length ||
                    dados.daily.time.length !== dados.daily.temperature_2m_min.length ||
                    dados.daily.time.length !== dados.daily.precipitation_probability_max.length){
                        throw new Error("Os dados da previsão estão incompletos.");
                }

                console.log("retorno api", dados);

                const infoClimaAtual = dados.current;
                const infoUnidadeMedida = dados.current_units;
                const infoMaxMin = dados.daily;
                const unMedidaMaxMin = dados.daily_units; 

                temperatura.textContent = formatarValores(
                    infoClimaAtual.temperature_2m,
                    infoUnidadeMedida.temperature_2m
                );

                condicao.textContent = formatarValores(
                    mostrarCondicaoClima(infoClimaAtual.weather_code)
                );

                maxMin.textContent = `Máx. ${formatarValores(infoMaxMin.temperature_2m_max[0], unMedidaMaxMin.temperature_2m_max)} / ` +
                    `Mín. ${formatarValores(infoMaxMin.temperature_2m_min[0], unMedidaMaxMin.temperature_2m_min)} - ` +
                    `Sensação térmica: ${formatarValores(infoClimaAtual.apparent_temperature, infoUnidadeMedida.apparent_temperature)}`;
                umidade.textContent = `${formatarValores(infoClimaAtual.relative_humidity_2m, infoUnidadeMedida.relative_humidity_2m)} - Umidade`;
                vento.textContent = `${formatarValores(infoClimaAtual.wind_speed_10m, infoUnidadeMedida.wind_speed_10m)} - Vento`;
                chuva.textContent = `Probabilidade de chuva: ${formatarValores(infoMaxMin.precipitation_probability_max[0], unMedidaMaxMin.precipitation_probability_max)}`;
              
                while(listaPrevisao.firstChild){
                    listaPrevisao.removeChild(listaPrevisao.firstChild);
                }

                infoMaxMin.time.forEach(function(data, posicao){ 
                    const itemPrevisao = document.createElement('li');
                    const dataPrevisao = new Date(data + "T12:00:00");
                    const diaSemana = dataPrevisao.toLocaleDateString('pt-BR', {weekday: 'long'});                   

                    itemPrevisao.textContent = diaSemana + " - " +
                        formatarValores(mostrarCondicaoClima(infoMaxMin.weather_code[posicao])) + " - " +
                        "Máx. " + formatarValores(infoMaxMin.temperature_2m_max[posicao], unMedidaMaxMin.temperature_2m_max) + " - " +
                        "Mín. " + formatarValores(infoMaxMin.temperature_2m_min[posicao], unMedidaMaxMin.temperature_2m_min) + " - " +
                        "Probabilidade de chuva: " + formatarValores(infoMaxMin.precipitation_probability_max[posicao], unMedidaMaxMin.precipitation_probability_max);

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
    }

    function formatarValores(valor, unidade){
        if(valor === null || valor === undefined){
            return "Indisponível";
        }
        
         if(unidade === "%"){
            return `${valor}%`;
        }

        if(unidade){
            return `${valor} ${unidade}`;
        }

        return valor;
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

            itemFav.addEventListener('click', function(){
                consultarClima(favorito.latitude, favorito.longitude, favorito.nome, favorito.pais);
            });

            botaoRemover.textContent = "Remover";

            botaoRemover.addEventListener('click', function(e){
                e.stopPropagation();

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

                const locais = Array.isArray(dados.results) ? dados.results : [];

                if(locais.length === 0){
                    mensagem.textContent = "Nenhuma localidade encontrada.";
                    return;
                }

                mensagem.textContent = "Selecione o local desejado:";
                localconsultado.value = "";

                locais.forEach(function(local){
                    const itemLi = document.createElement('li');
                    let pais, localizacao;

                    if(local.country){
                        pais = local.country;
                    } else if(local.country_code){
                        pais = local.country_code;
                    } else {
                        pais = "Região não informada";
                    }

                    if(local.admin1 && local.admin1 !== pais){
                        localizacao = local.admin1 + ", " + pais;
                    } else {
                        localizacao = pais;
                    }

                    itemLi.textContent = local.name + " - " + localizacao;
                   
                    resultado.appendChild(itemLi);
                    
                    itemLi.addEventListener('click', function(e){
                        consultarClima(local.latitude, local.longitude, local.name, localizacao);
                    });
                });
            })
        
            .catch(function(erro){
                console.log("Erro ao localizar a cidade:", erro);
                mensagem.textContent = "Não foi possível localizar a cidade. Verifique sua conexão e tente novamente.";
            });
    });
});
