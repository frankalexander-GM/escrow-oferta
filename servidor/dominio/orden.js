
const { ethers } = require("ethers");
const { ErrorAplicacion } = require("./errores");

const ROLES = ["arbitro", "comprador", "vendedor"];

const ESTADOS = ["Inexistente", "Creado", "Financiado", "Liberado", "Reembolsado", "EnDisputa"];

function esBytes32(valor) {
  return /^0x[0-9a-fA-F]{64}$/.test(String(valor || "").trim());
}

function aBytes32(valor) {
  const texto = String(valor || "").trim();
  if (!texto) throw new ErrorAplicacion("Falta el id de la orden");
  if (esBytes32(texto)) return texto;
  return ethers.keccak256(ethers.toUtf8Bytes(texto));
}

function normalizarOrden(id, orden) {
  return {
    id,
    comprador: orden.comprador,
    vendedor: orden.vendedor,
    montoEther: ethers.formatEther(orden.monto),
    plazoEntrega: new Date(Number(orden.plazoEntrega) * 1000).toISOString(),
    estado: ESTADOS[Number(orden.estado)] || "Desconocido",
  };
}

function aDireccion(valor, direcciones) {
  const texto = String(valor || "").trim();
  if (ROLES.includes(texto)) {
    if (!direcciones[texto]) {
      throw new ErrorAplicacion(`La cuenta "${texto}" no está configurada`, 503);
    }
    return direcciones[texto];
  }
  if (!ethers.isAddress(texto)) {
    throw new ErrorAplicacion(`Dirección inválida: ${texto}`);
  }
  return ethers.getAddress(texto);
}

module.exports = { ROLES, ESTADOS, aBytes32, normalizarOrden, aDireccion };
