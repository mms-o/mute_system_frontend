export function create_schema(table_name,add_deposit){
    const columns_local = JSON.parse(localStorage.getItem("columns")).filter(c => c.table_name == table_name);
    const client_table = JSON.parse(localStorage.getItem("tables")).filter(c => c.table_name == table_name);
    const summaries_local_json = JSON.parse(localStorage.getItem("summaries"));
    
    const summaries_local=summaries_local_json.reduce((acc , curr) => {
      acc[curr.summary_key] = curr.can_view

      return acc
    },{})

    let depo_action=false;
    let depo_can_edit=false;
    let depo_can_create=false;

    if(add_deposit){
      depo_action=JSON.parse(localStorage.getItem("tables")).filter(c => c.table_name == "deposits")
        depo_can_edit = depo_action[0].can_edit;
        depo_can_create = depo_action[0].can_create;
    }
    
    const schema={
    columns   : columns_local,
    can_create: client_table[0].can_create,
    can_edit  : client_table[0].can_edit,
    summaries : summaries_local,
    depo_can_edit: depo_can_edit,
    depo_can_create: depo_can_create
    }
    
    return schema;
}