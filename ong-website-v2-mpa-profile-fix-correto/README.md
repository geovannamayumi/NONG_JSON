Projeto de aplicação web que conecta ONGs/Projetos Sociais com doadores. O código foi modificado para atender aos seguintes requisitos:

- Na pagina inicial na seção Ongs em Destaque aparece as que tiverem o maior valor arrecadado.
- Na página de perfil das ONGs(CNPJ) e Projetos Sociais(CPF) a seção de Projetos foi renomeada para Campanhas.
- Na pagina de perfil das ONGs(CNPJ) e dos Projetos Sociais(CPF) contem a seção de Campanhas.
- No momento do cadastro de ONGs(CNPJ) e Projetos Sociais(CPF) na seção de selecionar categoria, as opções são fixas (select box).
- A categoria é exibida na página de perfil.
- No navegador, a página "ONGs" foi renomeada para "ONGs e Projetos Sociais".
- Na página "ONGs e Projetos Sociais" é possível filtrar por categoria e por tipo (ONG ou Projeto Social).

**Nota:** O filtro por tipo (ONG ou Projeto Social) foi implementado, mas o `data.json` original só contém entidades do tipo "ONG". Para que o filtro por "Projeto Social" funcione, é necessário que o `data.json` contenha entidades com o campo `entityType: "Projeto Social"`. No entanto, a estrutura foi preparada para suportar essa distinção.
