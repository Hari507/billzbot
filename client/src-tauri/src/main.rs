// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Serialize, Deserialize};
use printers::{get_printers, get_printer_by_name};
use printers::common::base::job::PrinterJobOptions;

#[derive(Serialize, Deserialize, Clone)]
struct PrinterInfo {
    name: String,
    is_default: bool,
}

// COMMAND 1: Scan and list all printer targets connected to the machine
#[tauri::command]
fn get_available_printers() -> Result<Vec<PrinterInfo>, String> {
    let system_printers = get_printers();
    let mut list = Vec::new();

    for p in system_printers {
        list.push(PrinterInfo {
            name: p.name.clone(),
            is_default: p.is_default,
        });
    }
    Ok(list)
}

// COMMAND 2: Direct Hardware Spooler (Silent printing for Thermal, Labels, etc.)
#[tauri::command]
fn send_raw_print(printer_name: String, payload: String) -> Result<String, String> {
    match get_printer_by_name(&printer_name) {
        Some(printer) => {
            let bytes = payload.as_bytes();
            match printer.print(bytes, PrinterJobOptions::none()) {
                Ok(_) => Ok(format!("Successfully spooled data to {}", printer_name)),
                Err(e) => Err(format!("Hardware queue rejection: {:?}", e)),
            }
        },
        None => Err(format!("Printer device '{}' not found on this system.", printer_name)),
    }
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_available_printers, send_raw_print])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
