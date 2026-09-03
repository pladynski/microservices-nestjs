"use strict";
const { RuntimeBridge, WsConnectionData } = require("hypertube-nodejs-sdk");
function env(k,f){const v=process.env[k];return v&&v.trim()?v.trim():f;}
function fail(m){console.log("SMOKE TEST FAILED: "+m);throw new Error(m);}
async function facade(host,typeName){return RuntimeBridge.webSocket(new WsConnectionData(host)).nodejs().getType(typeName).execute();}
async function main(){
  const callerPid=process.pid;
  const userHost=env("USER_GRAFT_HOST","ws://127.0.0.1:25080/ws");
  console.log("== Graftcode min smoke (NestJS RMQ product_created -> Graft, remote node) ==");
  console.log("caller pid          = "+callerPid);
  console.log("user host           = "+userHost);
  const user=await facade(userHost,"ProductFacade");
  const userPid=(await user.invokeStaticMethod("hostPid").execute()).getValue();
  console.log("user.hostPid()      = "+userPid);
  if(Number(userPid)===callerPid)fail("user.hostPid() equals caller pid — call stayed in-process");
  const created=(await user.invokeStaticMethod("productCreated",1,"Widget","A widget","/img/w.png",0).execute()).getValue();
  console.log("ProductFacade.productCreated(1,Widget) = "+created);
  if(String(created)!=="ok")fail("expected productCreated ok, got "+created);
  const count=(await user.invokeStaticMethod("getProductCount").execute()).getValue();
  console.log("ProductFacade.getProductCount() = "+count);
  if(Number(count)!==1)fail("expected 1 product, got "+count);
  const name=(await user.invokeStaticMethod("getProductName",1).execute()).getValue();
  const desc=(await user.invokeStaticMethod("getProductDescription",1).execute()).getValue();
  const likes=(await user.invokeStaticMethod("getProductLikes",1).execute()).getValue();
  console.log("ProductFacade.getProductName(1) = "+name+" desc="+desc+" likes="+likes);
  if(name!=="Widget"||desc!=="A widget"||Number(likes)!==0)fail("expected Widget/A widget/0, got "+name+"/"+desc+"/"+likes);
  const updated=(await user.invokeStaticMethod("productUpdated",1,"Gadget","updated","/img/g.png",3).execute()).getValue();
  console.log("ProductFacade.productUpdated(1,Gadget) = "+updated);
  const name2=(await user.invokeStaticMethod("getProductName",1).execute()).getValue();
  const likes2=(await user.invokeStaticMethod("getProductLikes",1).execute()).getValue();
  if(name2!=="Gadget"||Number(likes2)!==3)fail("expected Gadget/3 after update, got "+name2+"/"+likes2);
  const deleted=(await user.invokeStaticMethod("productDeleted",1).execute()).getValue();
  console.log("ProductFacade.productDeleted(1) = "+deleted);
  const count2=(await user.invokeStaticMethod("getProductCount").execute()).getValue();
  if(Number(count2)!==0)fail("expected 0 products after delete, got "+count2);
  console.log("REMOTE PROOF: caller pid="+callerPid+" user pid="+userPid+" — Hypertube crossed WS to another process.");
  console.log("SMOKE TEST PASSED");
  process.exit(0);
}
main().catch(e=>{console.error(e);process.exit(1);});
